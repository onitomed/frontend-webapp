export interface CollectionAddress {
    line1?: string,
    line2?: string,
    city?: string,
    postcode?: string,
    country: string
}

export interface CollectionDetails {
    name: string,
    email: string,
    phone?: string,
    address: CollectionAddress
}

export interface CollectionRequest extends CollectionDetails {
    method: 'pickup' | 'post',
    returnService: boolean
}

export interface Collection extends CollectionRequest {
    id: string,
    patientName: string,
    region: 'delhi' | 'india' | 'international',
    price: number,
    status: 'booked' | 'in_transit' | 'digitizing' | 'completed',
    createdAt: string
}
