import { baseApi } from "../../api/baseApi";

export interface UploadImageResponse {
  provider: "CLOUDINARY" | "LOCAL_FALLBACK";
  publicId?: string;
  url: string;
  secureUrl: string;
  thumbnailUrl: string;
}

export const uploadsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUploadStatus: builder.query<any, void>({
      query: () => "/uploads/status",
    }),
    uploadImage: builder.mutation<UploadImageResponse, { file: File; folder?: string }>({
      query: ({ file, folder = "general" }) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: `/uploads/image?folder=${encodeURIComponent(folder)}`,
          method: "POST",
          body: formData,
        };
      },
    }),
  }),
});

export const { useGetUploadStatusQuery, useUploadImageMutation } = uploadsApi;
