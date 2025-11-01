'use client';

interface CursorPosition {
  line: number;
  column: number;
  userId: string;
  userName: string;
}

interface UserAvatarsProps {
  cursorPositions: CursorPosition[];
}

export default function UserAvatars({ cursorPositions }: UserAvatarsProps) {
  const getColorForUserId = (userId: string) => {
    const colors = [
      'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
      'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ];
    const index = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
  };

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm text-gray-300">Collaborators:</span>
      <div className="flex -space-x-2">
        {cursorPositions.map((position) => (
          <div
            key={position.userId}
            className={`w-8 h-8 rounded-full ${getColorForUserId(position.userId)} border-2 border-gray-800 flex items-center justify-center text-white text-xs font-medium`}
            title={`${position.userName} (Line ${position.line})`}
          >
            {position.userName.slice(0, 2).toUpperCase()}
          </div>
        ))}
      </div>
    </div>
  );
}