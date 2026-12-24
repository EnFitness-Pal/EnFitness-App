import AsyncStorage from '@react-native-async-storage/async-storage';
import {updatePremiumAPI} from '../src/api/Premium';
import {
  claimPendingPayments,
  savePendingPayment,
} from '../src/services/payments';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../src/api/Premium', () => ({updatePremiumAPI: jest.fn()}));

const payment = orderId => ({orderId, expirationDate: 'x', money: '8.99'});

beforeEach(async () => {
  await AsyncStorage.clear();
  updatePremiumAPI.mockReset();
});

test('keeps a payment until the API accepts it', async () => {
  await savePendingPayment(1, payment('A'));
  updatePremiumAPI.mockRejectedValueOnce(new Error('Network Error'));
  const failed = await claimPendingPayments(1);
  expect(failed.premium).toBeNull();
  expect(failed.pending).toEqual([payment('A')]);

  updatePremiumAPI.mockResolvedValue({data: {Id: 7}});
  expect((await claimPendingPayments(1)).premium).toEqual({Id: 7});
  expect((await claimPendingPayments(1)).pending).toEqual([]);
  expect(updatePremiumAPI).toHaveBeenCalledTimes(2);
});

test('one rejected payment does not hold back or erase another', async () => {
  await savePendingPayment(1, payment('A'));
  await savePendingPayment(1, payment('B'));
  updatePremiumAPI.mockImplementation(async (id, orderId) => {
    if (orderId === 'A') {
      throw new Error('rejected');
    }
    return {data: {Id: 8}};
  });
  const {premium, pending} = await claimPendingPayments(1);
  expect(premium).toEqual({Id: 8});
  expect(pending).toEqual([payment('A')]);
});

test('a payment saved during a claim is not lost', async () => {
  await savePendingPayment(1, payment('A'));
  updatePremiumAPI.mockResolvedValue({data: {}});
  await Promise.all([
    claimPendingPayments(1),
    savePendingPayment(1, payment('B')),
  ]);
  await claimPendingPayments(1);
  expect(updatePremiumAPI.mock.calls.map(call => call[1])).toEqual(['A', 'B']);
});

test('payments belong to one user and are saved once', async () => {
  await savePendingPayment(1, payment('A'));
  await savePendingPayment(1, payment('A'));
  await claimPendingPayments(2);
  expect(updatePremiumAPI).not.toHaveBeenCalled();
  updatePremiumAPI.mockResolvedValue({data: {}});
  await claimPendingPayments(1);
  expect(updatePremiumAPI).toHaveBeenCalledTimes(1);
});
