export interface StationCountry {
  ID?: number
  ISOCode?: string
  Title?: string
}

export interface StationAddress {
  ID?: number
  Title?: string
  AddressLine1?: string
  AddressLine2?: string
  Town?: string
  StateOrProvince?: string
  Postcode?: string
  Country?: StationCountry
  Latitude?: number
  Longitude?: number
  ContactTelephone1?: string
  AccessComments?: string
  RelatedURL?: string
  Distance?: number
}

export interface StationConnectionType {
  ID?: number
  Title?: string
  FormalName?: string
}

export interface StationLevel {
  ID?: number
  Title?: string
}

export interface StationStatus {
  ID?: number
  Title?: string
  IsOperational?: boolean
}

export interface StationConnection {
  ID?: number
  ConnectionType?: StationConnectionType
  Level?: StationLevel
  StatusType?: StationStatus
  PowerKW?: number
  Amps?: number
  Voltage?: number
  CurrentType?: {
    ID?: number
    Title?: string
    Description?: string
  }
  Quantity?: number
}

export interface StationOperator {
  ID?: number
  Title?: string
}

export interface Station {
  ID: number
  UUID?: string
  AddressInfo?: StationAddress
  Connections?: StationConnection[]
  OperatorInfo?: StationOperator
  UsageType?: {
    ID?: number
    Title?: string
  }
  UsageCost?: string
  NumberOfPoints?: number
  GeneralComments?: string
  StatusType?: StationStatus
  IsRecentlyVerified?: boolean
  DateLastVerified?: string
  DateLastStatusUpdate?: string
}
