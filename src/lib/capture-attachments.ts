const DB_NAME = 'forma-capture-attachments'
const STORE_NAME = 'blobs'
const DB_VERSION = 1
type AttachmentRecord = { id: string; blob: Blob; name: string; type: string; savedAt: string }
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('Local attachment storage is unavailable in this browser.')); return }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open local attachment storage.'))
  })
}
export async function saveCaptureAttachment(record: AttachmentRecord): Promise<void> {
  const db = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(record)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error || new Error('Could not save attachment.'))
    tx.onabort = () => reject(tx.error || new Error('Attachment save was cancelled.'))
  })
  db.close()
}
export async function getCaptureAttachment(id: string): Promise<AttachmentRecord | null> {
  const db = await openDatabase()
  const record = await new Promise<AttachmentRecord | null>((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id)
    request.onsuccess = () => resolve((request.result as AttachmentRecord | undefined) || null)
    request.onerror = () => reject(request.error || new Error('Could not load attachment.'))
  })
  db.close()
  return record
}
export async function deleteCaptureAttachment(id: string): Promise<void> {
  const db = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error || new Error('Could not remove attachment.'))
  })
  db.close()
}
