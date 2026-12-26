import { apiCall } from '../lib/neon-api';


export class StorageService {
 static async ensureBucketExists(...args:any[]):Promise<any>{return apiCall('/api/v1/storage/ensureBucketExists',{method:'POST',body:{args}});}
 static async uploadProfileImage(...args:any[]):Promise<any>{return apiCall('/api/v1/storage/uploadProfileImage',{method:'POST',body:{args}});}
 static async deleteProfileImage(...args:any[]):Promise<any>{return apiCall('/api/v1/storage/deleteProfileImage',{method:'POST',body:{args}});}
}
