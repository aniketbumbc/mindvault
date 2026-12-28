import type { Metadata } from "next";
import { BookmarkList } from "@/components/bookmarks/BookmarkList";

export const metadata: Metadata = { title: "Bookmarks · Second Brain" };

export default function BookmarksPage() {
  return <BookmarkList />;
}
