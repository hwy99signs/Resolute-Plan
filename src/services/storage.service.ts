import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as FileSystemLegacy from 'expo-file-system/legacy';
import { NeonAuthClient } from '../lib/neon-auth';

const apiOrigin=((import.meta as any)?.env?.VITE_RESOLUTE_API_URL||Constants.expoConfig?.extra?.apiUrl||'').replace(/\/$/,'');
const mimeFor=(ext:string)=>({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp'} as Record<string,string>)[ext]||'image/jpeg';

export class StorageService {
  static async uploadProfileImage(userId:string,imageUri:string):Promise<string>{
    const {user,session}=await NeonAuthClient.getSession();
    if(!user||!session?.token)throw new Error('Sign in before uploading a profile image.');
    if(user.id!==userId)throw new Error('You can only upload your own profile image.');
    if(!apiOrigin)throw new Error('Profile image storage is not configured.');
    const ext=imageUri.split('?')[0].split('.').pop()?.toLowerCase()||'jpg';
    const contentType=mimeFor(ext);
    let blob:Blob;
    try{const response=await fetch(imageUri);if(!response.ok)throw new Error('Image file could not be read.');blob=await response.blob();}
    catch(fetchError){
      if(Platform.OS==='web')throw fetchError;
      const base64=await FileSystemLegacy.readAsStringAsync(imageUri,{encoding:FileSystemLegacy.EncodingType.Base64});
      const binary=atob(base64);const bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
      blob=new Blob([bytes],{type:contentType});
    }
    if(blob.size>5*1024*1024)throw new Error('Image must be 5 MB or smaller.');
    const form=new FormData();form.append('file',blob,`profile.${ext}`);
    const response=await fetch(`${apiOrigin}/api/v1/storage/uploadProfileImage`,{method:'POST',headers:{Authorization:`Bearer ${session.token}`},body:form});
    const result=await response.json().catch(()=>null);if(!response.ok)throw new Error(result?.error||'Profile image upload failed.');
    if(!result?.publicUrl)throw new Error('Storage did not return an image URL.');
    return result.publicUrl as string;
  }
  static async deleteProfileImage(imageUrl:string):Promise<void>{
    const {user,session}=await NeonAuthClient.getSession();if(!user||!session?.token)throw new Error('Sign in before deleting a profile image.');
    const response=await fetch(`${apiOrigin}/api/v1/storage/deleteProfileImage`,{method:'POST',headers:{Authorization:`Bearer ${session.token}`,'Content-Type':'application/json'},body:JSON.stringify({imageUrl})});
    const result=await response.json().catch(()=>null);if(!response.ok)throw new Error(result?.error||'Profile image deletion failed.');
  }
}
