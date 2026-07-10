"use client";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>("today");
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedCustomDate, setSelectedCustomDate] = useState<Date | null>(null);

  useEffect(() => {
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/auth");
      } else {
        setUser(session.user);
        fetchTasks(session.user.id);
      }
      setLoading(false);
    }
    checkUser();
  }, [router]);

  async function fetchTasks(userId: string) {
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    
    if (error) console.error("Error:", error.message);
    else setTasks(data || []);
  }

  async function handleAddTask() {
    if (!newTask.trim() || !user) return;

    const { error } = await supabase.from("todos").insert({
      task: newTask,
      user_id: user.id,
    });

    if (error) alert("Error: " + error.message);
    else {
      setNewTask("");
      fetchTasks(user.id);
    }
  }

  async function handleToggle(id: string, currentStatus: boolean) {
    const { error } = await supabase
      .from("todos")
      .update({ is_completed: !currentStatus })
      .eq("id", id);

    if (error) console.error(error.message);
    else fetchTasks(user.id);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("todos").delete().eq("id", id);
    if (error) console.error(error.message);
    else fetchTasks(user.id);
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const dateOnly = date.toDateString();
    const todayOnly = today.toDateString();
    const yesterdayOnly = yesterday.toDateString();

    if (dateOnly === todayOnly) return "Hari Ini";
    if (dateOnly === yesterdayOnly) return "Kemarin";
    
    return date.toLocaleDateString("id-ID", { 
      weekday: "long", 
      year: "numeric", 
      month: "long", 
      day: "numeric" 
    });
  }

  function formatDateShort(date: Date) {
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function formatDateCalendar(date: Date) {
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function getDateKey(dateString: string) {
    return new Date(dateString).toDateString();
  }

  const groupedTasks = tasks.reduce((groups: any, task) => {
    const dateKey = getDateKey(task.created_at);
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(task);
    return groups;
  }, {});

  const sortedDates = Object.keys(groupedTasks).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  const todayKey = new Date().toDateString();
  const filteredDates = selectedDate === "today" 
    ? sortedDates.filter(date => date === todayKey)
    : selectedDate === "all"
    ? sortedDates
    : selectedDate === "custom" && selectedCustomDate
    ? sortedDates.filter(date => date === selectedCustomDate.toDateString())
    : sortedDates;

  const displayedDates = selectedDate === "today" && filteredDates.length === 0 
    ? [todayKey] 
    : filteredDates;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-900 dark:via-purple-900 dark:to-gray-900 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="pixel-loader mx-auto"></div>
          <p className="mt-6 text-gray-700 dark:text-gray-300 font-bold text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  const completedCount = tasks.filter(t => t.is_completed).length;
  const totalCount = tasks.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-900 dark:via-purple-900 dark:to-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <main className="max-w-4xl mx-auto">
        {/* Header Card */}
        <div className="bg-white dark:bg-gray-800 border-4 border-gray-900 dark:border-gray-700 mb-8 pixel-shadow-lg">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 border-b-4 border-gray-900 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-yellow-400 border-4 border-gray-900 flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-900" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 2L7 4H3v4l2 2-2 2v4h4l2 2 2-2h4v-4l2-2-2-2V6h-4L9 2z"/>
                    <rect x="10" y="10" width="4" height="4"/>
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ textShadow: '3px 3px 0 rgba(0,0,0,0.3)' }}>
                    TASK MASTER
                  </h1>
                  <p className="text-sm text-indigo-100">
                    {user?.email}
                  </p>
                </div>
              </div>
              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  router.push("/auth");
                }}
                className="px-4 py-2 bg-red-500 border-4 border-gray-900 text-white font-bold hover:bg-red-600 transition-colors pixel-btn"
              >
                LOGOUT
              </button>
            </div>
          </div>

          {/* Stats & Progress */}
          <div className="p-6 bg-gray-50 dark:bg-gray-900">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div className="bg-white dark:bg-gray-800 border-3 border-gray-900 dark:border-gray-700 p-3 pixel-shadow">
                <div className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">TOTAL</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{totalCount}</div>
              </div>
              <div className="bg-white dark:bg-gray-800 border-3 border-gray-900 dark:border-gray-700 p-3 pixel-shadow">
                <div className="text-xs font-bold text-green-600 mb-1">SELESAI</div>
                <div className="text-2xl font-bold text-green-600">{completedCount}</div>
              </div>
              <div className="bg-white dark:bg-gray-800 border-3 border-gray-900 dark:border-gray-700 p-3 pixel-shadow">
                <div className="text-xs font-bold text-orange-600 mb-1">AKTIF</div>
                <div className="text-2xl font-bold text-orange-600">{totalCount - completedCount}</div>
              </div>
              <div className="bg-white dark:bg-gray-800 border-3 border-gray-900 dark:border-gray-700 p-3 pixel-shadow">
                <div className="text-xs font-bold text-purple-600 mb-1">PROGRESS</div>
                <div className="text-2xl font-bold text-purple-600">
                  {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
                </div>
              </div>
            </div>

            {totalCount > 0 && (
              <div className="relative h-8 bg-gray-300 dark:bg-gray-700 border-3 border-gray-900 dark:border-gray-600 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-400 to-emerald-500 border-r-3 border-gray-900 dark:border-gray-600 transition-all duration-500"
                  style={{ width: `${(completedCount / totalCount) * 100}%` }}
                >
                  <div className="h-full w-full" style={{
                    backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(255,255,255,0.1) 4px, rgba(255,255,255,0.1) 8px)'
                  }}></div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-gray-900 mix-blend-difference">
                    {completedCount} / {totalCount} TASKS
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Current Date Display */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 border-4 border-gray-900 dark:border-gray-700 p-6 mb-8 pixel-shadow-lg">
          <div className="flex items-center justify-center gap-4">
            <div className="w-16 h-16 bg-white border-4 border-gray-900 flex flex-col items-center justify-center">
              <div className="text-xs font-bold text-gray-600">{new Date().toLocaleDateString("id-ID", { month: "short" }).toUpperCase()}</div>
              <div className="text-2xl font-bold text-gray-900">{new Date().getDate()}</div>
            </div>
            <div className="text-white">
              <div className="text-sm font-medium opacity-90">Tanggal Hari Ini</div>
              <div className="text-2xl font-bold" style={{ textShadow: '2px 2px 0 rgba(0,0,0,0.3)' }}>
                {formatDateCalendar(new Date())}
              </div>
            </div>
          </div>
        </div>

        {/* Add Task Form */}
        <div className="bg-white dark:bg-gray-800 border-4 border-gray-900 dark:border-gray-700 p-6 mb-8 pixel-shadow-lg">
          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">
            <svg className="inline-block w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
            </svg>
            Tambah Task Baru
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAddTask()}
              placeholder="Ketik task kamu di sini..."
              className="flex-1 px-4 py-3 border-4 border-gray-900 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 font-medium focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={handleAddTask}
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 border-4 border-gray-900 dark:border-gray-700 text-white font-bold hover:from-indigo-600 hover:to-purple-700 transition-all pixel-btn"
            >
              <svg className="inline-block w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
              </svg>
              TAMBAH
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <button
            onClick={() => {
              setSelectedDate("today");
              setSelectedCustomDate(null);
              setShowCalendar(false);
            }}
            className={`flex-1 px-6 py-4 border-4 border-gray-900 dark:border-gray-700 font-bold transition-all pixel-btn ${
              selectedDate === "today"
                ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            <svg className="inline-block w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10z"/>
            </svg>
            HARI INI
          </button>
          <button
            onClick={() => {
              setSelectedDate("all");
              setSelectedCustomDate(null);
              setShowCalendar(false);
            }}
            className={`flex-1 px-6 py-4 border-4 border-gray-900 dark:border-gray-700 font-bold transition-all pixel-btn ${
              selectedDate === "all"
                ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            <svg className="inline-block w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/>
              <path d="M7 10h2v2H7zm0 4h2v2H7zm4-4h2v2h-2zm0 4h2v2h-2zm4-4h2v2h-2zm0 4h2v2h-2z"/>
            </svg>
            SEMUA RIWAYAT
          </button>
          <button
            onClick={() => setShowCalendar(!showCalendar)}
            className={`flex-1 px-6 py-4 border-4 border-gray-900 dark:border-gray-700 font-bold transition-all pixel-btn ${
              selectedDate === "custom"
                ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            <svg className="inline-block w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z"/>
            </svg>
            PILIH TANGGAL
          </button>
        </div>

        {/* Calendar Picker */}
        {showCalendar && (
          <div className="bg-white dark:bg-gray-800 border-4 border-gray-900 dark:border-gray-700 p-6 mb-8 pixel-shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white uppercase">
                <svg className="inline-block w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
                </svg>
                Cari Task Berdasarkan Tanggal
              </h3>
              <button
                onClick={() => setShowCalendar(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>
            <input
              type="date"
              onChange={(e) => {
                const date = new Date(e.target.value + "T00:00:00");
                setSelectedCustomDate(date);
                setSelectedDate("custom");
              }}
              className="w-full px-4 py-3 border-4 border-gray-900 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-medium focus:outline-none focus:border-indigo-500"
            />
            {selectedCustomDate && (
              <div className="mt-4 p-4 bg-indigo-100 dark:bg-indigo-900/30 border-3 border-indigo-500">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase mb-1">Tanggal Dipilih:</div>
                    <div className="text-lg font-bold text-indigo-900 dark:text-indigo-100">
                      {formatDateCalendar(selectedCustomDate)}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedCustomDate(null);
                      setSelectedDate("today");
                      setShowCalendar(false);
                    }}
                    className="px-4 py-2 bg-red-500 border-3 border-gray-900 text-white font-bold hover:bg-red-600 transition-colors pixel-btn text-sm"
                  >
                    RESET
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tasks List */}
        {displayedDates.length === 0 || (displayedDates.length === 1 && !groupedTasks[displayedDates[0]]) ? (
          <div className="bg-white dark:bg-gray-800 border-4 border-gray-900 dark:border-gray-700 p-16 text-center pixel-shadow-lg">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-200 dark:bg-gray-700 border-4 border-gray-900 dark:border-gray-600 flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/>
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 uppercase">
              {selectedDate === "custom" && selectedCustomDate 
                ? `Tidak Ada Task di ${formatDateShort(selectedCustomDate)}`
                : "Belum Ada Task"
              }
            </h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium">
              {selectedDate === "custom" 
                ? "Coba pilih tanggal lain atau tambahkan task baru"
                : "Tambahkan task pertamamu untuk memulai!"
              }
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {displayedDates.map((dateKey) => {
              const dateTasks = groupedTasks[dateKey] || [];
              const dateCompleted = dateTasks.filter((t: any) => t.is_completed).length;
              const dateTotal = dateTasks.length;

              return (
                <div key={dateKey} className="bg-white dark:bg-gray-800 border-4 border-gray-900 dark:border-gray-700 pixel-shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 border-b-4 border-gray-900 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white border-3 border-gray-900 flex items-center justify-center">
                          <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10z"/>
                          </svg>
                        </div>
                        <h2 className="text-lg font-bold text-white uppercase" style={{ textShadow: '2px 2px 0 rgba(0,0,0,0.3)' }}>
                          {formatDate(dateKey)}
                        </h2>
                      </div>
                      {dateTotal > 0 && (
                        <span className="px-3 py-1 bg-white border-3 border-gray-900 text-sm font-bold text-gray-900">
                          {dateCompleted}/{dateTotal}
                        </span>
                      )}
                    </div>
                  </div>

                  {dateTasks.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400 font-medium">
                      Tidak ada task di tanggal ini
                    </div>
                  ) : (
                    <ul className="divide-y-4 divide-gray-900 dark:divide-gray-700">
                      {dateTasks.map((task: any) => (
                        <li
                          key={task.id}
                          className="p-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                        >
                          <div className="flex items-start gap-4">
                            <button
                              onClick={() => handleToggle(task.id, task.is_completed)}
                              className="flex-shrink-0 w-8 h-8 border-3 border-gray-900 dark:border-gray-600 flex items-center justify-center transition-all hover:scale-110 mt-1"
                              style={{
                                backgroundColor: task.is_completed ? "#10b981" : "#ffffff",
                              }}
                            >
                              {task.is_completed && (
                                <svg
                                  className="w-6 h-6 text-white"
                                  fill="none"
                                  strokeWidth="3"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path strokeLinecap="square" strokeLinejoin="miter" d="M5 13l4 4L19 7"></path>
                                </svg>
                              )}
                            </button>

                            <div className="flex-1 min-w-0">
                              <p
                                onClick={() => handleToggle(task.id, task.is_completed)}
                                className="cursor-pointer text-gray-900 dark:text-white font-medium text-lg transition-all"
                                style={{
                                  textDecoration: task.is_completed ? "line-through" : "none",
                                  opacity: task.is_completed ? 0.5 : 1,
                                }}
                              >
                                {task.task}
                              </p>
                              <div className="flex items-center gap-2 mt-2 text-xs font-bold text-gray-500 dark:text-gray-400">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm4.2 14.2L11 13V7h1.5v5.2l4.5 2.7-.8 1.3z"/>
                                </svg>
                                {new Date(task.created_at).toLocaleTimeString("id-ID", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                            </div>

                            <button
                              onClick={() => handleDelete(task.id)}
                              className="flex-shrink-0 w-10 h-10 bg-red-500 border-3 border-gray-900 dark:border-gray-700 text-white hover:bg-red-600 transition-all pixel-btn"
                              title="Hapus task"
                            >
                              <svg
                                className="w-5 h-5 mx-auto"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                              </svg>
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
