export type Sex = 'female' | 'male' | 'other'
export type InfoCategory = 'allergy' | 'reaction' | 'medical'

export interface PatientInfoItem {
    _id: string,
    category: InfoCategory,
    name: string
}

export interface PatientInfo {
    dateOfBirth: string | null,
    sex: Sex | null,
    items: PatientInfoItem[]
}

export const SEXES: { value: Sex, label: string }[] = [
    { value: 'female', label: 'Female' },
    { value: 'male', label: 'Male' },
    { value: 'other', label: 'Other' }
]

export const INFO_CATEGORIES: { value: InfoCategory, label: string, example: string }[] = [
    { value: 'allergy', label: 'Allergies', example: 'Peanut' },
    { value: 'reaction', label: 'Adverse drug reactions', example: 'Penicillin' },
    { value: 'medical', label: 'Notes', example: 'Type 2 diabetes' }
]

export function ageFrom(dateOfBirth: string): number {
    const [year, month, day] = dateOfBirth.slice(0, 10).split('-').map(Number)
    const today = new Date()
    const birthdayPassed = today.getMonth() + 1 > month || (today.getMonth() + 1 == month && today.getDate() >= day)
    return today.getFullYear() - year - (birthdayPassed ? 0 : 1)
}
