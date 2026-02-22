import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Speaker, Plus, Trash2, Clock, Calendar, Volume2, VolumeX, ArrowUp, Users } from 'lucide-react';
import { INTERVIEWEES } from './data';
import { Interviewee, Announcement } from './types';

// Sophisticated Lighter Colors
const COLORS = {
  lime: '#D9E99B', // Lighter Lime
  purple: '#8B6BAF', // Lighter Purple
  purpleDark: '#622D8B',
  red: '#FF6B6B',
  bg: '#FDFDFD',
};

interface AnalogClockProps {
  targetMinutes: number | null;
}

const AnalogClock = ({ targetMinutes }: AnalogClockProps) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = time.getSeconds();
  const minutes = time.getMinutes();
  const hours = time.getHours();

  const secDeg = (seconds / 60) * 360;
  const minDeg = ((minutes + seconds / 60) / 60) * 360;
  const hourDeg = ((hours % 12 + minutes / 60) / 12) * 360;

  const targetDeg = targetMinutes !== null 
    ? ((minutes + targetMinutes + seconds / 60) / 60) * 360 
    : null;

  return (
    <div className="relative w-64 h-64 rounded-full border-[12px] border-purple-100 bg-white shadow-inner flex items-center justify-center">
      {/* Clock Face Marks */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1.5 h-4 bg-gray-200"
          style={{ transform: `rotate(${i * 30}deg) translateY(-104px)` }}
        />
      ))}
      
      {/* Target Red Line */}
      {targetDeg !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute w-1.5 h-28 bg-red-400 origin-bottom rounded-full z-10"
          style={{ 
            top: '50%',
            left: '50%',
            height: '112px',
            marginTop: '-112px',
            marginLeft: '-0.75px',
            transform: `rotate(${targetDeg}deg)` 
          }}
        />
      )}

      {/* Hands */}
      {/* Hour Hand */}
      <div 
        className="absolute w-2.5 h-16 bg-[#622D8B] origin-bottom rounded-full shadow-sm z-20" 
        style={{ 
          top: '50%',
          left: '50%',
          marginTop: '-64px',
          marginLeft: '-1.25px',
          transform: `rotate(${hourDeg}deg)` 
        }} 
      />
      {/* Minute Hand */}
      <div 
        className="absolute w-2 h-24 bg-[#8B6BAF] origin-bottom rounded-full shadow-sm z-10" 
        style={{ 
          top: '50%',
          left: '50%',
          marginTop: '-96px',
          marginLeft: '-1px',
          transform: `rotate(${minDeg}deg)` 
        }} 
      />
      {/* Second Hand */}
      <div 
        className="absolute w-1 h-28 bg-[#D9E99B] origin-bottom rounded-full z-30" 
        style={{ 
          top: '50%',
          left: '50%',
          marginTop: '-112px',
          marginLeft: '-0.5px',
          transform: `rotate(${secDeg}deg)` 
        }} 
      />
      {/* Center Dot */}
      <div className="absolute w-5 h-5 bg-[#622D8B] rounded-full z-40 border-4 border-white shadow-md" />
    </div>
  );
};

export default function App() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState('02/25');
  const [selectedTime, setSelectedTime] = useState('09:20');
  const [stopwatchInput, setStopwatchInput] = useState('');
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);
  const [showFinished, setShowFinished] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('jinair_announcements');
    if (saved) setAnnouncements(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('jinair_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) {
      if (timeLeft === 0) {
        setShowFinished(true);
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.play().catch(() => {});
        setTimeout(() => setShowFinished(false), 5000);
        setEndTime(null);
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const startStopwatch = () => {
    const mins = parseInt(stopwatchInput);
    if (isNaN(mins) || mins <= 0) return;
    setTimeLeft(mins * 60);
    const end = new Date();
    end.setMinutes(end.getMinutes() + mins);
    setEndTime(end);
    setShowFinished(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formatDigitalTime = (date: Date) => {
    return date.toLocaleTimeString('ko-KR', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const filteredInterviewees = useMemo(() => {
    return INTERVIEWEES.filter(i => i.date === selectedDate && i.time === selectedTime);
  }, [selectedDate, selectedTime]);

  const getInterviewee = (group: string, order: string) => {
    return filteredInterviewees.find(i => i.group === group && i.order === order);
  };

  const addAnnouncement = () => {
    if (!newAnnouncement.trim()) return;
    const item: Announcement = {
      id: crypto.randomUUID(),
      text: newAnnouncement,
      createdAt: Date.now(),
    };
    setAnnouncements([...announcements, item]);
    setNewAnnouncement('');
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements(announcements.filter(a => a.id !== id));
  };

  const playAllTTS = () => {
    if (announcements.length === 0) return;
    if (isTtsPlaying) {
      window.speechSynthesis.cancel();
      setIsTtsPlaying(false);
      return;
    }
    window.speechSynthesis.cancel();
    setIsTtsPlaying(true);
    const utterances = announcements.map((a, index) => {
      const utterance = new SpeechSynthesisUtterance(a.text);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.9;
      if (index === announcements.length - 1) {
        utterance.onend = () => setIsTtsPlaying(false);
      }
      return utterance;
    });
    utterances.forEach(u => window.speechSynthesis.speak(u));
  };

  const dates = ['02/25', '02/26'];
  const times = Array.from(new Set(INTERVIEWEES.filter(i => i.date === selectedDate).map(i => i.time))).sort();

  return (
    <div className="min-h-screen bg-[#f5f5f5] font-sans text-[#1a1a1a] flex flex-col">
      {/* Header Section */}
      <header className="bg-white px-12 py-12 flex items-center justify-between border-b border-gray-200">
        <div className="flex flex-col gap-4">
          <h1 className="text-6xl font-black tracking-tight text-gray-900 leading-tight">
            2026년 상반기 신입 객실승무원 채용 1차 면접
          </h1>
          <div className="flex items-center gap-6">
            <div className="flex gap-3">
              {dates.map(date => (
                <button
                  key={date}
                  onClick={() => {
                    setSelectedDate(date);
                    setSelectedTime('09:20');
                  }}
                  className={`px-8 py-3 rounded-2xl font-black text-xl transition-all ${
                    selectedDate === date 
                    ? 'bg-gray-900 text-white shadow-xl' 
                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  {date}
                </button>
              ))}
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {times.map(time => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`px-6 py-3 rounded-2xl font-black text-lg transition-all whitespace-nowrap ${
                    selectedTime === time 
                    ? 'bg-gray-900 text-white shadow-xl' 
                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-12">
          {/* Unified Time Module */}
          <div className="flex items-center gap-10 bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm">
            <AnalogClock targetMinutes={timeLeft !== null ? Math.ceil(timeLeft / 60) : null} />
            
            <div className="flex flex-col gap-8">
              <div className="flex flex-col items-center">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Current Time</div>
                <div className="text-5xl font-mono font-black text-gray-900">{formatDigitalTime(currentTime)}</div>
                {endTime && (
                  <div className="mt-3 px-4 py-1 bg-red-50 rounded-full text-red-500 font-mono font-bold text-sm">
                    Target: {formatDigitalTime(endTime)}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    placeholder="Min"
                    value={stopwatchInput}
                    onChange={(e) => setStopwatchInput(e.target.value)}
                    className="w-24 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-2xl font-black focus:outline-none focus:ring-2 focus:ring-gray-900"
                  />
                  <button
                    onClick={startStopwatch}
                    className="bg-gray-900 text-white font-black text-lg px-6 py-3 rounded-2xl hover:bg-black transition-all shadow-lg active:scale-95"
                  >
                    시작
                  </button>
                </div>
                <div className="bg-gray-100 px-8 py-4 rounded-3xl text-center border border-gray-200">
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Countdown</div>
                  <div className={`text-5xl font-mono font-black ${timeLeft !== null && timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-gray-900'}`}>
                    {timeLeft !== null ? formatTime(timeLeft) : '00:00'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-16 relative">
        <AnimatePresence>
          {showFinished && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white p-24 rounded-[5rem] shadow-2xl border-[20px] border-red-50 text-center"
              >
                <h2 className="text-[12rem] font-black text-red-500 leading-none tracking-tighter mb-10">종료</h2>
                <p className="text-5xl text-gray-400 font-medium">면접 준비를 모두 마쳐주시기 바랍니다.</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Seat Map Grid - Single Row for A, B, C, D */}
        <div className="max-w-[1900px] mx-auto">
          <div className="grid grid-cols-4 gap-12">
            {['A조', 'B조', 'C조', 'D조'].map((group, groupIdx) => (
              <div key={group} className="flex flex-col gap-8 relative">
                {/* Arrow Indicator between B and C */}
                {groupIdx === 2 && (
                  <div className="absolute -left-6 top-1/2 -translate-y-1/2 -translate-x-full flex flex-col items-center text-gray-300">
                    <ArrowUp className="w-12 h-12 stroke-[3px]" />
                    <span className="text-sm font-black whitespace-nowrap mt-2">단상 방향</span>
                  </div>
                )}

                <div className="flex items-center justify-center py-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
                  <span className="text-4xl font-black text-gray-900">{group}</span>
                </div>
                
                <div className="flex flex-col gap-10">
                  {/* Top Row */}
                  <div className="grid grid-cols-4 gap-3">
                    {['A', 'B', 'C', 'D'].map(order => (
                      <div key={order}>
                        <SeatCard order={order} person={getInterviewee(group, order)} />
                      </div>
                    ))}
                  </div>

                  {/* Subtle Divider */}
                  <div className="flex items-center gap-4">
                    <div className="h-px bg-gray-200 flex-1" />
                    <div className="w-2 h-2 rounded-full bg-gray-200" />
                    <div className="h-px bg-gray-200 flex-1" />
                  </div>

                  {/* Bottom Row */}
                  <div className="grid grid-cols-4 gap-3">
                    {['E', 'F', 'G', 'H'].map(order => (
                      <div key={order}>
                        <SeatCard order={order} person={getInterviewee(group, order)} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 p-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-8">
              <div className="bg-gray-900 p-5 rounded-3xl text-white shadow-xl">
                <Speaker className="w-10 h-10" />
              </div>
              <h3 className="text-5xl font-black text-gray-900 tracking-tight">안내사항</h3>
              <button
                onClick={playAllTTS}
                className={`ml-10 flex items-center gap-4 px-10 py-5 rounded-[2rem] font-black text-2xl transition-all ${
                  isTtsPlaying 
                  ? 'bg-red-50 text-red-500 border border-red-100' 
                  : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                {isTtsPlaying ? <VolumeX className="w-8 h-8" /> : <Volume2 className="w-8 h-8" />}
                {isTtsPlaying ? '방송 중단' : '전체 안내 방송'}
              </button>
            </div>

            <div className="flex gap-5">
              <input
                type="text"
                value={newAnnouncement}
                onChange={(e) => setNewAnnouncement(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addAnnouncement()}
                placeholder="안내사항 입력..."
                className="w-[40rem] bg-gray-50 border-2 border-gray-100 rounded-[2rem] px-10 py-5 text-2xl focus:border-gray-900 focus:bg-white focus:outline-none transition-all"
              />
              <button
                onClick={addAnnouncement}
                className="bg-gray-900 text-white p-5 rounded-[2rem] hover:bg-black transition-all shadow-2xl active:scale-95"
              >
                <Plus className="w-12 h-12" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-6 max-h-[30rem] overflow-y-auto pr-8 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {announcements.map((a, idx) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="flex items-center justify-between bg-white p-10 rounded-[3rem] border border-gray-100 group hover:border-gray-300 hover:shadow-2xl transition-all"
                >
                  <div className="flex items-center gap-10">
                    <span className="flex items-center justify-center w-16 h-16 bg-gray-50 rounded-3xl text-gray-400 font-black text-4xl">
                      {idx + 1}
                    </span>
                    <p className="text-4xl font-bold text-gray-800 leading-tight">{a.text}</p>
                  </div>
                  <button
                    onClick={() => deleteAnnouncement(a.id)}
                    className="text-gray-200 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 p-6"
                  >
                    <Trash2 className="w-12 h-12" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface SeatCardProps {
  order: string;
  person?: Interviewee;
}

function SeatCard({ order, person }: SeatCardProps) {
  return (
    <motion.div
      layout
      className={`relative h-36 rounded-3xl border-2 transition-all flex flex-col items-center justify-center p-4 ${
        person 
        ? 'bg-white border-gray-100 shadow-sm hover:shadow-xl hover:border-[#D9E99B] hover:-translate-y-1' 
        : 'bg-gray-50/50 border-dashed border-gray-200 opacity-40'
      }`}
    >
      <div className="absolute top-3 left-4 text-xs font-black text-[#8B6BAF]/40">
        {order}
      </div>
      {person ? (
        <div className="text-5xl font-black text-[#622D8B] tracking-tighter truncate w-full text-center px-2 leading-tight">
          {person.name}
        </div>
      ) : (
        <div className="text-gray-200 font-black text-sm tracking-widest">EMPTY</div>
      )}
    </motion.div>
  );
}
