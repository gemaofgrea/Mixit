import apiClient from "@/api/client";
import {
  Banner,
  BannersListResponse,
  BannerResponse,
  CreateBannerInput,
  UpdateBannerInput,
} from "../types/banner.types";

export const getBanners = async (): Promise<BannersListResponse> => {
  const response = await apiClient.get<BannersListResponse>("/banner");
  return response.data;
};

export const createBanner = async (
  data: CreateBannerInput
): Promise<BannerResponse> => {
  const response = await apiClient.post<BannerResponse>("/banner", data);
  return response.data;
};

export const updateBanner = async (
  bannerId: string,
  data: UpdateBannerInput
): Promise<BannerResponse> => {
  const response = await apiClient.put<BannerResponse>(`/banner/${bannerId}`, data);
  return response.data;
};

export const deleteBanner = async (
  bannerId: string
): Promise<{ message: string; data: { id: string } }> => {
  const response = await apiClient.delete<{ message: string; data: { id: string } }>(
    `/banner/${bannerId}`
  );
  return response.data;
};

export const bannerApi = {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};

export default bannerApi;

