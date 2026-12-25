export interface Banner {
  _id: string;
  image: string;
  name?: string;
  size?: string;
  isActive?: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBannerInput {
  image: string;
  name?: string;
  size?: string;
  isActive?: boolean;
  order?: number;
}

export interface UpdateBannerInput {
  image?: string;
  name?: string;
  size?: string;
  isActive?: boolean;
  order?: number;
}

export interface BannersListResponse {
  message: string;
  data: Banner[];
}

export interface BannerResponse {
  message: string;
  data: Banner;
}

