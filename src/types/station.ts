export interface OcmReference {
  ID: number
  Title?: string
  IsOperational?: boolean | null
}

export interface StationAddress {
  ID?: number
  Title?: string
  AddressLine1?: string
  AddressLine2?: string
  Town?: string
  StateOrProvince?: string
  Postcode?: string
  Country?: OcmReference
  Latitude: number
  Longitude: number
  ContactTelephone1?: string
  AccessComments?: string
  RelatedURL?: string
  Distance?: number
  DistanceUnit?: string
}

export interface StationConnection {
  ID?: number
  ConnectionTypeID?: number
  ConnectionType?: OcmReference
  StatusTypeID?: number
  StatusType?: OcmReference
  LevelID?: number
  Level?: OcmReference
  Amps?: number
  Voltage?: number
  PowerKW?: number
  CurrentTypeID?: number
  CurrentType?: OcmReference
  Quantity?: number
  Comments?: string
}

export interface StationOperator {
  ID: number
  Title?: string
  WebsiteURL?: string
  Comments?: string
  PhonePrimaryContact?: string
}

export interface Station {
  ID: number
  UUID?: string
  OperatorInfo?: StationOperator | null
  StatusType?: OcmReference | null
  UsageType?: OcmReference | null
  NumberOfPoints?: number | null
  GeneralComments?: string | null
  UsageCost?: string | null
  DateLastStatusUpdate?: string
  DateCreated?: string
  AddressInfo: StationAddress
  Connections?: StationConnection[] | null
}