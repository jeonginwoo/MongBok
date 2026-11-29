import { chzzk_live_client, soop_search_client, youtube_search_client, twitch_gql_client } from "@/api/client";
import { getLiveStatus } from "@/api/live";

const getChzzkSearch = async (keyword) => {
  try {
    const response = await chzzk_live_client.get(`/service/v1/search/channels`, {
      params: { keyword, size: 5 },
    });

    const list = response.data?.content?.data ?? [];
    const result = await Promise.all(
      list.map(async (item) => {
        try {
          const liveStatus = await getLiveStatus(
            item.channel.channelId,
            "chzzk"
          );
          return {
            ...liveStatus,
            id: item.channel.channelId,
            platform: "chzzk",
          };
        } catch (e) {
          return null;
        }
      })
    );

    return result.filter((item) => item !== null);
  } catch (error) {
    console.error("❌ [Chzzk] 검색 실패:", error.message || error);
    return [];
  }
};

const getSoopSearch = async (keyword) => {
  try {
    const response = await soop_search_client.get(`/api.php`, {
      params: {
        m: "searchHistory",
        service: "list",
        d: keyword,
      },
    });

    const list = response.data?.suggest_bj ?? [];
    const result = await Promise.all(
      list.map(async (item) => {
        try {
          const liveStatus = await getLiveStatus(item.user_id, "soop");
          return {
            ...liveStatus,
            id: item.user_id,
            platform: "soop",
          };
        } catch (e) {
          return null;
        }
      })
    );

    return result.filter((item) => item !== null);
  } catch (error) {
    console.error("❌ [Soop] 검색 실패:", error.message || error);
    return [];
  }
};

const getYoutubeSearch = async (keyword) => {
  try {
    const response = await youtube_search_client.get(``, {
      params: { keyword },
      timeout: 10000, // 10초 타임아웃
    });

    const list = response.data?.channels ?? [];
    const result = await Promise.all(
      list.map(async (item) => {
        try {
          const liveStatus = await getLiveStatus(item.id, "youtube");
          return {
            ...liveStatus,
            id: item.id,
            platform: "youtube",
          };
        } catch (e) {
          return null;
        }
      })
    );

    return result.filter((item) => item !== null);
  } catch (error) {
    console.error("❌ [YouTube] 검색 실패:", error.message || error);
    // Network Error나 timeout이 발생해도 빈 배열 반환
    return [];
  }
};

const getTwitchSearch = async (keyword) => {
  try {
    const body = [
      {
        operationName: "SearchResultsPage_SearchResults",
        variables: {
          platform: "web",
          query: keyword,
          options: {
            targets: null,
            shouldSkipDiscoveryControl: false,
          },
          requestID: crypto.randomUUID(),
        },
        extensions: {
          persistedQuery: {
            version: 1,
            sha256Hash: "c1fe88431e82c9fc449f6478f9864ae095614baf1a0fac686d7ad8e23c6aea7e",
          },
        },
      },
    ];

    const response = await twitch_gql_client.post("", body);
    const edges = response.data?.[0]?.data?.searchFor?.channels?.edges ?? [];
    
    // 상위 5개 채널만 사용
    const list = edges.slice(0, 5).map(edge => edge.item);

    const result = await Promise.all(
      list.map(async (item) => {
        try {
          const liveStatus = await getLiveStatus(item.login, "twitch");
          return {
            ...liveStatus,
            id: item.login,
            platform: "twitch",
          };
        } catch (e) {
          return null;
        }
      })
    );

    return result.filter((item) => item !== null);
  } catch (error) {
    console.error("❌ [Twitch] 검색 실패:", error.message || error);
    return [];
  }
};

export const searchChannels = async (keyword, platform) => {
  if (!keyword || keyword.trim() === "") return [];

  if (platform === "chzzk") {
    return await getChzzkSearch(keyword);
  }

  if (platform === "soop") {
    return await getSoopSearch(keyword);
  }

  if (platform === "youtube") {
    return await getYoutubeSearch(keyword);
  }

  if (platform === "twitch") {
    return await getTwitchSearch(keyword);
  }

  console.warn(`⚠️ 지원하지 않는 플랫폼: ${platform}`);
  return [];
};
