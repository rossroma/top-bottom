import RankingBoard from '@/components/RankingBoard';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
  return (
    <main className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900 overflow-hidden transition-colors duration-200">
      <header className="py-1.5 px-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between shrink-0 transition-colors duration-200">
        <div className="flex items-center gap-4 flex-1 justify-center mr-9">
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">从夯到拉排名工具</h1>
          <span className="text-xs text-gray-500 dark:text-gray-400">上传图片，自由拖拽</span>
        </div>
        <ThemeToggle />
      </header>
      
      <div className="flex-1 overflow-hidden">
        <RankingBoard />
      </div>
      
      <footer className="py-1 px-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-center text-xs text-gray-400 dark:text-gray-500 shrink-0 transition-colors duration-200">
        © {new Date().getFullYear()} 从夯到拉排名网页 | Power by Qoder
      </footer>
    </main>
  );
}
