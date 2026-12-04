/**
 * Book and group names take their own direction (dir='auto'), so a title is cut
 * at its own end. They relied on `text-align: match-parent` to stay aligned
 * with the UI, which Chromium doesn't support: an English title in an RTL UI
 * sat at the left while its author sat at the right.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import type { Book } from '@/types/book';
import BookItem from '@/app/library/components/BookItem';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/context/EnvContext', () => ({ useEnv: () => ({ appService: null }) }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/hooks/useTranslation', () => ({ useTranslation: () => (text: string) => text }));
vi.mock('@/hooks/useResponsiveSize', () => ({ useResponsiveSize: (size: number) => size }));
vi.mock('@/hooks/useMedianPageDurationSecs', () => ({
  useMedianPageDurationSecs: () => undefined,
}));
vi.mock('@/components/BookCover', () => ({ default: () => null }));
await import('@/styles/globals.css');
afterEach(cleanup);

const makeBook = (title: string, author: string): Book => ({
  hash: title,
  title,
  author,
  format: 'EPUB',
  createdAt: 1,
  updatedAt: 1,
  metadata: { title, author, language: 'en', description: `${title}, a short description.` },
});
const props = {
  coverFit: 'crop' as const,
  isSelectMode: false,
  bookSelected: false,
  transferProgress: null,
  handleBookUpload: vi.fn(),
  handleBookDownload: vi.fn(),
  showBookDetailsModal: vi.fn(),
  showTimeRemaining: false,
};

const inkEdges = (el: Element) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  const { left, right } = range.getBoundingClientRect();
  return { left, right };
};

describe('book item text follows the UI alignment', () => {
  for (const [uiDir, title, author] of [
    ['rtl', 'Hamlet', 'William Shakespeare'],
    ['ltr', 'صباح في الحديقة', 'كاتب الاختبار'],
  ] as const) {
    it(`aligns a title in the other script with its author, ${uiDir} UI, list view`, () => {
      render(
        <div dir={uiDir} style={{ width: 600 }}>
          <BookItem {...props} mode='list' book={makeBook(title, author)} />
        </div>,
      );
      const heading = screen.getByRole('heading', { name: title });
      const box = heading.getBoundingClientRect();
      const edge = uiDir === 'rtl' ? 'right' : 'left';
      for (const el of [heading, screen.getByText(author)]) {
        expect(Math.abs(inkEdges(el)[edge] - box[edge])).toBeLessThan(2);
      }
    });
  }
});
