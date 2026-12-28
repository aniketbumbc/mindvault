import type { Metadata } from "next";
import { BookmarkList } from "@/components/bookmarks/BookmarkList";

export const metadata: Metadata = { title: "Bookmarks · Manova" };

export default function BookmarksPage() {
  return <BookmarkList />;
}
