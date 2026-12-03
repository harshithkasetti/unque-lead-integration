export type MetaLeadField = {
  name: string;
  values: string[];
};

export type MetaLead = {
  id: string;
  created_time?: string;
  field_data?: MetaLeadField[];
};

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
};