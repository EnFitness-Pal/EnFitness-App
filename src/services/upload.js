import storage from '@react-native-firebase/storage';

// Uploads a file from the phone to a folder and resolves to its public address.
// onProgress gets a percentage. Rejects when the upload fails.
export async function uploadFile(uri, folder, onProgress) {
    const file = uri.slice(uri.lastIndexOf('/') + 1);
    const dot = file.lastIndexOf('.');
    const [name, extension] = dot < 0 ? [file, ''] : [file.slice(0, dot), file.slice(dot)];
    const reference = storage().ref(`${folder}/${name}${Date.now()}${extension}`);
    const task = reference.putFile(uri);
    task.on('state_changed', ({ bytesTransferred, totalBytes }) => {
        onProgress(totalBytes > 0 ? Math.round((bytesTransferred / totalBytes) * 100) : 0);
    });
    await task;
    return reference.getDownloadURL();
}
