'use client';

import { useState, useCallback } from 'react';
import { Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { formatRelativeDate } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useMemberStore } from '@/stores/member-store';
import type { Comment } from '@/types';
import { staggerItem } from '@/lib/animations';

interface CommentSectionProps {
  comments: Comment[];
  currentMemberId: string;
  onAdd: (content: string) => void;
  onRemove: (commentId: string) => void;
  className?: string;
}

export function CommentSection({
  comments,
  currentMemberId,
  onAdd,
  onRemove,
  className,
}: CommentSectionProps) {
  const [content, setContent] = useState('');
  const getMemberById = useMemberStore((s) => s.getMemberById);

  const handleSubmit = useCallback(() => {
    if (!content.trim()) return;
    onAdd(content.trim());
    setContent('');
  }, [content, onAdd]);

  return (
    <div className={cn('space-y-4', className)}>
      <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100">
        Yorumlar ({comments.length})
      </h4>

      {/* Comment input */}
      <div className="space-y-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Yorumunuzu yazın..."
          className="min-h-[60px]"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={!content.trim()}
          >
            Yorum Yap
          </Button>
        </div>
      </div>

      {/* Comment list */}
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {comments
            .slice()
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            )
            .map((comment) => {
              const member = getMemberById(comment.memberId);
              const isOwn = comment.memberId === currentMemberId;

              return (
                <motion.div
                  key={comment.id}
                  variants={staggerItem}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                  className="group flex gap-3"
                >
                  <Avatar
                    name={member?.name ?? 'Unknown'}
                    color={member?.avatarColor}
                    size="sm"
                    className="mt-0.5 ring-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {member?.name ?? 'Unknown'}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        {formatRelativeDate(comment.createdAt)}
                      </span>
                      {isOwn && (
                        <button
                          onClick={() => onRemove(comment.id)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-red-500 transition-all ml-auto"
                          aria-label="Yorumu sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5 whitespace-pre-wrap">
                      {comment.content}
                    </p>
                  </div>
                </motion.div>
              );
            })}
        </AnimatePresence>

        {comments.length === 0 && (
          <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-4">
            Henüz yorum yok
          </p>
        )}
      </div>
    </div>
  );
}
