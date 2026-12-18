// Kullanıcı ve adres tipleri (Firebase Authentication + Firestore "users", "addresses").

/** Oturum açmış kullanıcının profili (Firestore users/{uid}) */
export interface UserProfile {
  uid: string
  email: string
  name: string
  surname: string
  phone: string
  birthDate: string
  gender: '' | 'female' | 'male' | 'other'
  marketing: boolean
  createdAt: string
}

export type ProfileUpdate = Partial<Pick<UserProfile, 'name' | 'surname' | 'phone' | 'birthDate' | 'gender' | 'marketing'>>

export interface RegisterInput {
  name: string
  surname: string
  email: string
  password: string
  marketing: boolean
}

export interface LoginInput {
  email: string
  password: string
  remember: boolean
}

/** Teslimat adresi (Firestore "addresses" koleksiyonu) */
export interface Address {
  id: string
  uid: string
  title: string
  name: string
  surname: string
  phone: string
  city: string
  district: string
  line: string
  postalCode: string
  isDefault: boolean
}

export type AddressInput = Omit<Address, 'id' | 'uid'>
