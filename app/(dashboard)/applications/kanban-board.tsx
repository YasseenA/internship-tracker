'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from '@hello-pangea/dnd';
import type { Tables } from '@/types/supabase';

type Application = Tables<'applications'>;

const COLUMNS = [
  { id: 'bookmarked', label: 'Bookmarked', color: 'bg-gray-400' },
  { id: 'applied', label: 'Applied', color: 'bg-blue-500' },
  { id: 'online_assessment', label: 'OA', color: 'bg-purple-500' },
  { id: 'phone_screen', label: 'Phone Screen', color: 'bg-amber-500' },
  { id: 'interview', label: 'Interview', color: 'bg-amber-600' },
  { id: 'offer', label: 'Offer', color: 'bg-green-500' },
  { id: 'rejected', label: 'Rejected', color: 'bg-red-500' },
  { id: 'withdrawn', label: 'Withdrawn', color: 'bg-gray-500' },
] as const;

function formatDeadline(dateStr: string | null): string | null {
  if (!dateStr) return null;
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

interface KanbanBoardProps {
  applications: Application[];
  onEdit: (app: Application) => void;
}

export function KanbanBoard({ applications, onEdit }: KanbanBoardProps) {
  const router = useRouter();
  const [items, setItems] = useState(applications);

  const grouped = COLUMNS.map((col) => ({
    ...col,
    items: items.filter((app) => app.status === col.id),
  }));

  async function handleDragEnd(result: DropResult) {
    const { draggableId, destination } = result;
    if (!destination) return;

    const newStatus = destination.droppableId as Application['status'];
    const app = items.find((a) => a.id === draggableId);
    if (!app || app.status === newStatus) return;

    const prev = [...items];
    setItems((cur) =>
      cur.map((a) => (a.id === draggableId ? { ...a, status: newStatus } : a))
    );

    const supabase = createClient();
    const { error } = await supabase
      .from('applications')
      .update({ status: newStatus })
      .eq('id', draggableId);

    if (error) {
      setItems(prev);
    } else {
      router.refresh();
    }
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {grouped.map((col) => (
          <div
            key={col.id}
            className="flex w-64 flex-shrink-0 flex-col rounded-xl border border-gray-200 bg-gray-50"
          >
            <div className="flex items-center gap-2 px-3 py-2.5">
              <div className={`h-2.5 w-2.5 rounded-full ${col.color}`} />
              <span className="text-sm font-medium text-gray-700">
                {col.label}
              </span>
              <span className="ml-auto text-xs text-gray-400">
                {col.items.length}
              </span>
            </div>

            <Droppable droppableId={col.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[120px] flex-1 space-y-2 px-2 pb-2 transition-colors ${
                    snapshot.isDraggingOver ? 'bg-blue-50/50' : ''
                  }`}
                >
                  {col.items.map((app, index) => (
                    <Draggable
                      key={app.id}
                      draggableId={app.id}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          onClick={() => onEdit(app)}
                          className={`cursor-pointer rounded-lg border bg-white p-3 text-sm shadow-sm transition-shadow hover:shadow ${
                            snapshot.isDragging
                              ? 'border-blue-300 shadow-md'
                              : 'border-gray-200'
                          }`}
                        >
                          <p className="font-medium text-gray-900">
                            {app.company_name}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {app.role_title}
                          </p>
                          {app.deadline && (
                            <p className="mt-1.5 text-xs text-gray-400">
                              Due {formatDeadline(app.deadline)}
                            </p>
                          )}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}
