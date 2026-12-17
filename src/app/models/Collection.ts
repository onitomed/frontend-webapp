export interface CollectionAddress {
    line1: string,
    line2?: string,
    city: string,
    postcode: string,
    country: string
}

export interface CollectionRequest {
    name: string,
    email: string,
    phone?: string,
    address: CollectionAddress,
    method: 'pickup' | 'post',
    returnService: boolean
}

export interface Collection {
    id: string,
    patientName: string,
    method: 'pickup' | 'post',
    returnService: boolean,
    region: 'delhi' | 'india' | 'international',
    price: number,
    status: 'booked' | 'in_transit' | 'digitizing' | 'completed',
    createdAt: string
}
