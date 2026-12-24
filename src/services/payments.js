import AsyncStorage from '@react-native-async-storage/async-storage';
import { updatePremiumAPI } from '../api/Premium';

const key = (personId) => `PendingPayments:${personId}`;

async function read(personId) {
    try {
        return JSON.parse(await AsyncStorage.getItem(key(personId))) ?? [];
    } catch (err) {
        return [];
    }
}

const write = (personId, payments) => payments.length
    ? AsyncStorage.setItem(key(personId), JSON.stringify(payments))
    : AsyncStorage.removeItem(key(personId));

// One at a time, so that saving and claiming cannot overwrite each other.
let queue = Promise.resolve();
const enqueue = (task) => {
    const result = queue.then(task);
    queue = result.catch(() => {});
    return result;
};

// Call it as soon as PayPal takes the money, before telling the API: the
// payment must survive a lost connection or a closed app.
export function savePendingPayment(personId, payment) {
    return enqueue(async () => {
        const payments = await read(personId);
        if (!payments.some(({ orderId }) => orderId === payment.orderId)) {
            await write(personId, [...payments, payment]);
        }
    });
}

// Sends every saved payment to the API. A payment is only forgotten once the
// API has accepted it, so a failed one is sent again next time.
export function claimPendingPayments(personId) {
    return enqueue(async () => {
        const remaining = [];
        let premium = null;
        let error = null;
        for (const payment of await read(personId)) {
            try {
                const { data } = await updatePremiumAPI(personId, payment.orderId, payment.expirationDate, payment.money);
                premium = data;
            } catch (err) {
                error = err;
                remaining.push(payment);
            }
        }
        if (premium) {
            await write(personId, remaining);
        }
        return { premium, pending: remaining, error };
    });
}
