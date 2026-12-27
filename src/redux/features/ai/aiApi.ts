import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "@/lib/api";

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    askAi: builder.mutation<
      ProvenanceEnvelope<any>,
      { question: string; upazilaId?: string; cropSlug?: string }
    >({
      query: (body) => ({
        url: "/ai/chat",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AiConversations", "DbStatus"],
    }),
    getAiConversations: builder.query<{ persistence: string; data: any[] }, void>({
      query: () => "/ai/conversations",
      providesTags: ["AiConversations"],
    }),
    analyzeDiseaseImage: builder.mutation<
      ProvenanceEnvelope<any>,
      { file: File; cropSlug?: string; upazilaId?: string }
    >({
      query: ({ file, cropSlug, upazilaId }) => {
        const formData = new FormData();
        formData.append("file", file);
        const qs = new URLSearchParams();
        if (cropSlug) qs.set("cropSlug", cropSlug);
        if (upazilaId) qs.set("upazilaId", upazilaId);
        const s = qs.toString();
        return {
          url: s ? `/ai/disease-analysis?${s}` : "/ai/disease-analysis",
          method: "POST",
          body: formData,
        };
      },
    }),
  }),
});

export const {
  useAskAiMutation,
  useGetAiConversationsQuery,
  useAnalyzeDiseaseImageMutation,
} = aiApi;
