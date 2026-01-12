import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Id, Task } from "../../types";
import DeleteIcon from "../Icons/DeleteIcon";
import { useState } from "react";

interface Props {
  task: Task;
  deleteTask: (id: Id) => void;
  updateTask: (id: Id, content: string) => void;
}

function TaskCard({ task, deleteTask, updateTask }: Props) {
  const [mouseIsOver, setMouseIsOver] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [taskContent, setTaskContent] = useState(task.content);

  const toggleEditMode = () => {
    setEditMode((prev) => !prev);
    setMouseIsOver(false);
  };

  const closeEditMode = () => {
    setEditMode(false);
    setMouseIsOver(false);
  };

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: task.id,
      data: {
        type: "task",
        task,
      },
      disabled: editMode,
    });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  //  Edit UI
  if (editMode) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="
          bg-white rounded-xl
          p-2 sm:p-3
          mb-2 sm:mb-3
          shadow-sm border border-blue-300
        "
      >
        <textarea
          autoFocus
          value={taskContent}
          onChange={(e) => setTaskContent(e.target.value)}
          onBlur={() => {
            updateTask(task.id, taskContent);
            closeEditMode();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              updateTask(task.id, taskContent);
              closeEditMode();
            }

            if (e.key === "Escape") {
              setTaskContent(task.content);
              closeEditMode();
            }
          }}
          className="
            w-full min-h-[80px] sm:min-h-[70px]
            resize-none rounded-lg
            border border-gray-300
            px-2 sm:px-3 py-2
            text-xs sm:text-sm text-black
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
        />

        <p className="text-[10px] sm:text-xs text-gray-500 mt-2">
          Enter = Save • Shift+Enter = New line • Esc = Cancel
        </p>
      </div>
    );
  }

 
  return (
    <div
      onClick={toggleEditMode}
      ref={setNodeRef}
      style={style}
      className={`
        bg-white rounded-xl
        p-2 sm:p-3
        mb-2 sm:mb-3
        shadow-sm border border-gray-200
        hover:shadow-md hover:border-gray-300
        transition-all duration-200
        ${isDragging ? "opacity-50" : ""}
      `}
      onMouseEnter={() => setMouseIsOver(true)}
      onMouseLeave={() => setMouseIsOver(false)}
    >
      <div className="flex items-start justify-between gap-2">
        {/*  Drag Handle Only */}
        <div
          {...attributes}
          {...listeners}
          className="
            cursor-grab active:cursor-grabbing
            pr-1 sm:pr-2
            text-gray-400 select-none
            text-base sm:text-lg
          "
          title="Drag task"
          onClick={(e) => e.stopPropagation()}
        >
          ⋮⋮
        </div>

        <p className="text-xs sm:text-sm font-medium text-gray-900 break-words flex-1">
          {task.content}
        </p>

       {/*  Delete Button */}
{/*  Mobile: Always show */}
<button
  type="button"
  onClick={(e) => {
    e.stopPropagation();
    deleteTask(task.id);
  }}
  className="
    md:hidden
    p-1.5 sm:p-2 rounded-lg
    text-gray-500 hover:text-red-600
    hover:bg-red-50
    transition-all duration-200
    active:scale-95
  "
  title="Delete task"
>
  <DeleteIcon />
</button>

{/*  Desktop: show only on hover */}
{mouseIsOver && (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      deleteTask(task.id);
    }}
    className="
      hidden md:inline-flex
      p-1.5 sm:p-2 rounded-lg
      text-gray-500 hover:text-red-600
      hover:bg-red-50
      transition-all duration-200
      active:scale-95
    "
    title="Delete task"
  >
    <DeleteIcon />
  </button>
)}

      </div>
    </div>
  );
}

export default TaskCard;
