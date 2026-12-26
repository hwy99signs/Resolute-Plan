import { apiCall } from '../lib/neon-api';
import type { Database } from '../types/database';
type Profile = Database['public']['Tables']['profiles']['Row'];
type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];
export class ProfileService {
 static async getProfile(userId:string):Promise<Profile|null>{return apiCall('/api/v1/profile/'+encodeURIComponent(userId));}
 static async updateProfile(userId:string,updates:ProfileUpdate):Promise<Profile>{return apiCall('/api/v1/profile/'+encodeURIComponent(userId),{method:'PATCH',body:updates});}
 static async completeOnboarding(userId:string):Promise<void>{await apiCall('/api/v1/profile/'+encodeURIComponent(userId)+'/onboarding',{method:'POST'});}
 static async hasPremium(userId:string):Promise<boolean>{const p=await this.getProfile(userId);return !!(p as any)?.premium;}
 static async upgradeToPremium(userId:string):Promise<void>{await apiCall('/api/v1/profile/'+encodeURIComponent(userId)+'/premium',{method:'POST'});}
}
