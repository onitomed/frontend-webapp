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

export const INFO_CATEGORIES: { value: InfoCategory, label: string, example: string, max: number }[] = [
    { value: 'allergy', label: 'Allergies', example: 'Peanut', max: 140 },
    { value: 'reaction', label: 'Drug reactions', example: 'Penicillin', max: 140 },
    { value: 'medical', label: 'Notes', example: 'Type 2 diabetes', max: 1000 }
]

export function excerpt(text: string, length = 60): string {
    return text.length > length ? text.slice(0, length).trimEnd() + '…' : text
}

export function ageFrom(dateOfBirth: string): number {
    const [year, month, day] = dateOfBirth.slice(0, 10).split('-').map(Number)
    const today = new Date()
    const birthdayPassed = today.getMonth() + 1 > month || (today.getMonth() + 1 == month && today.getDate() >= day)
    return today.getFullYear() - year - (birthdayPassed ? 0 : 1)
}
