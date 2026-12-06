import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import TagBox from "./TagBox";
import TagsService from "@/Services/tags.service";

function TagBar({ tags = [] }) {
  const [tagList, setTagList] = useState([]);
  const accessToken = useSelector((state) => state.auth.accessToken);
  const cachedTags = useSelector((state) => state.tags?.tags || state.tags || []);

  useEffect(() => {
    if (!Array.isArray(tags) || tags.length === 0) {
      setTagList([]);
      return;
    }

    let isMounted = true;

    const resolveTags = async () => {
      const cacheMap = new Map(
        (Array.isArray(cachedTags) ? cachedTags : [])
          .filter((t) => t?._id)
          .map((t) => [t._id, t])
      );

      const resolved = await Promise.all(
        tags.map(async (item) => {
          // Already a populated tag object
          if (item && typeof item === "object" && item.name) {
            return item;
          }

          const tagId = typeof item === "object" ? item?._id : item;
          if (!tagId) return null;

          // Resolve instantly from Redux cache if available
          if (cacheMap.has(tagId)) {
            return cacheMap.get(tagId);
          }

          // Fallback to API fetch only for uncached IDs
          try {
            const res = await TagsService.getTagById(tagId, accessToken);
            return res?.data || null;
          } catch {
            return null;
          }
        })
      );

      if (isMounted) {
        setTagList(resolved.filter(Boolean));
      }
    };

    resolveTags();
    return () => {
      isMounted = false;
    };
  }, [tags, accessToken, cachedTags]);

  if (tagList.length === 0) return null;

  return (
    <div className="flex w-full flex-wrap items-center justify-start gap-1.5">
      {tagList.map((tag, idx) => (
        <TagBox key={tag._id || `${tag.name}-${idx}`} tag={tag} />
      ))}
    </div>
  );
}

export default TagBar;