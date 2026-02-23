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
    <div className="relative w-56 h-56 rounded-full border-[10px] border-gray-100 bg-white shadow-inner flex items-center justify-center">
      {/* Clock Face Marks */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-3 bg-gray-200"
          style={{ transform: `rotate(${i * 30}deg) translateY(-90px)` }}
        />
      ))}
      
      {/* Target Red Line */}
      {targetDeg !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute w-1 h-24 bg-red-400 origin-bottom rounded-full z-10"
          style={{ 
            top: '50%',
            left: '50%',
            height: '96px',
            marginTop: '-96px',
            marginLeft: '-0.5px',
            transform: `rotate(${targetDeg}deg)` 
          }}
        />
      )}

      {/* Hands */}
      {/* Hour Hand */}
      <div 
        className="absolute w-2 h-14 bg-gray-800 origin-bottom rounded-full shadow-sm z-20" 
        style={{ 
          top: '50%',
          left: '50%',
          marginTop: '-56px',
          marginLeft: '-1px',
          transform: `rotate(${hourDeg}deg)` 
        }} 
      />
      {/* Minute Hand */}
      <div 
        className="absolute w-1.5 h-20 bg-gray-600 origin-bottom rounded-full shadow-sm z-10" 
        style={{ 
          top: '50%',
          left: '50%',
          marginTop: '-80px',
          marginLeft: '-0.75px',
          transform: `rotate(${minDeg}deg)` 
        }} 
      />
      {/* Second Hand */}
      <div 
        className="absolute w-0.5 h-24 bg-red-500 origin-bottom rounded-full z-30" 
        style={{ 
          top: '50%',
          left: '50%',
          marginTop: '-96px',
          marginLeft: '-0.25px',
          transform: `rotate(${secDeg}deg)` 
        }} 
      />
      {/* Center Dot */}
      <div className="absolute w-4 h-4 bg-gray-800 rounded-full z-40 border-2 border-white shadow-md" />
    </div>
  );
};

export default function App() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState('02/25');
  const [selectedTime, setSelectedTime] = useState('09:20');
  const [stopwatchInput, setStopwatchInput] = useState('');
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);
  const [showFinished, setShowFinished] = useState(false);

  // Customization State
  const [cardHeight, setCardHeight] = useState(100);
  const [cardFontSize, setCardFontSize] = useState(24);
  const [interviewees, setInterviewees] = useState<Interviewee[]>(INTERVIEWEES);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const savedAnnouncements = localStorage.getItem('jinair_announcements');
    if (savedAnnouncements) setAnnouncements(JSON.parse(savedAnnouncements));
    
    const savedInterviewees = localStorage.getItem('jinair_interviewees');
    if (savedInterviewees) setInterviewees(JSON.parse(savedInterviewees));
  }, []);

  useEffect(() => {
    localStorage.setItem('jinair_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('jinair_interviewees', JSON.stringify(interviewees));
  }, [interviewees]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || !isRunning) {
      if (timeLeft === 0) {
        setIsRunning(false);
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
  }, [timeLeft, isRunning]);

  const startStopwatch = () => {
    if (timeLeft !== null && timeLeft > 0) {
      setIsRunning(true);
      // Recalculate end time based on current time + remaining seconds
      const end = new Date();
      end.setSeconds(end.getSeconds() + timeLeft);
      setEndTime(end);
    } else {
      const mins = parseInt(stopwatchInput);
      if (isNaN(mins) || mins <= 0) return;
      setTimeLeft(mins * 60);
      setIsRunning(true);
      const end = new Date();
      end.setMinutes(end.getMinutes() + mins);
      setEndTime(end);
    }
    setShowFinished(false);
  };

  const pauseStopwatch = () => {
    setIsRunning(false);
    setEndTime(null);
  };

  const resetStopwatch = () => {
    setIsRunning(false);
    setTimeLeft(null);
    setEndTime(null);
    setStopwatchInput('');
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
    return interviewees.filter(i => i.date === selectedDate && i.time === selectedTime);
  }, [selectedDate, selectedTime, interviewees]);

  const getInterviewee = (group: string, order: string) => {
    return filteredInterviewees.find(i => i.group === group && i.order === order);
  };

  const updateIntervieweeName = (id: string, newName: string) => {
    setInterviewees(prev => prev.map(i => i.id === id ? { ...i, name: newName } : i));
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

  const playSingleTTS = (text: string) => {
    window.speechSynthesis.cancel();
    setIsTtsPlaying(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.9;
    utterance.onend = () => setIsTtsPlaying(false);
    utterance.onerror = () => setIsTtsPlaying(false);
    window.speechSynthesis.speak(utterance);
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

    let currentIndex = 0;

    const speakNext = () => {
      if (currentIndex >= announcements.length) {
        setIsTtsPlaying(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(announcements[currentIndex].text);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.9;
      
      utterance.onend = () => {
        currentIndex++;
        speakNext();
      };

      utterance.onerror = () => {
        setIsTtsPlaying(false);
      };

      window.speechSynthesis.speak(utterance);
    };

    speakNext();
  };

  const dates = ['02/25', '02/26'];
  const times = Array.from(new Set(interviewees.filter(i => i.date === selectedDate).map(i => i.time))).sort();

  return (
    <div className="min-h-screen bg-[#f8f9fa] font-sans text-[#1a1a1a] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-16 py-10 flex items-center justify-between shadow-sm z-10">
        <div className="flex flex-col gap-6">
          <h1 className="text-6xl font-black tracking-tight text-gray-900 leading-tight">
            2026년 상반기 신입 객실승무원 채용<br />
            <span className="text-gray-400">1차 면접 대기 현황</span>
          </h1>
          <div className="flex items-center gap-6">
            <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
              {dates.map(date => (
                <button
                  key={date}
                  onClick={() => {
                    setSelectedDate(date);
                    setSelectedTime('09:20');
                  }}
                  className={`px-10 py-3 rounded-xl font-bold transition-all text-xl ${
                    selectedDate === date 
                    ? 'bg-white text-gray-900 shadow-md' 
                    : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  {date}
                </button>
              ))}
            </div>
            <div className="w-px h-10 bg-gray-200" />
            <div className="flex gap-3 overflow-x-auto no-scrollbar max-w-3xl">
              {times.map(time => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap text-xl ${
                    selectedTime === time 
                    ? 'bg-gray-900 text-white shadow-lg scale-105' 
                    : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-12">
          {/* Analog Clock & Times */}
          <div className="flex flex-col items-center gap-4">
            <AnalogClock targetMinutes={timeLeft !== null ? Math.ceil(timeLeft / 60) : null} />
            <div className="flex flex-col items-center">
              <div className="text-2xl font-mono font-black text-gray-900">{formatDigitalTime(currentTime)}</div>
              {endTime && (
                <div className="text-red-500 font-mono font-bold text-lg">
                  종료: {formatDigitalTime(endTime)}
                </div>
              )}
            </div>
          </div>

          {/* Controls & Countdown */}
          <div className="flex flex-col gap-4 bg-gray-50 p-8 rounded-[2.5rem] border border-gray-100 shadow-inner min-w-[300px]">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  placeholder="분"
                  value={stopwatchInput}
                  onChange={(e) => setStopwatchInput(e.target.value)}
                  className="w-24 bg-white border border-gray-200 rounded-2xl px-4 py-3 text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all"
                />
                {!isRunning ? (
                  <button
                    onClick={startStopwatch}
                    className="flex-1 bg-gray-900 text-white font-bold text-xl px-6 py-3 rounded-2xl hover:bg-black transition-all active:scale-95 shadow-lg"
                  >
                    {timeLeft !== null ? '재개' : '시작'}
                  </button>
                ) : (
                  <button
                    onClick={pauseStopwatch}
                    className="flex-1 bg-orange-500 text-white font-bold text-xl px-6 py-3 rounded-2xl hover:bg-orange-600 transition-all active:scale-95 shadow-lg"
                  >
                    일시정지
                  </button>
                )}
                <button
                  onClick={resetStopwatch}
                  className="bg-gray-200 text-gray-600 font-bold text-xl px-6 py-3 rounded-2xl hover:bg-gray-300 transition-all active:scale-95 shadow-lg"
                >
                  리셋
                </button>
              </div>
              <div className="bg-white px-8 py-5 rounded-3xl text-center border border-gray-100 shadow-sm">
                <div className="text-xs text-gray-400 font-black uppercase tracking-widest mb-1">남은 시간</div>
                <div className={`text-6xl font-mono font-black ${timeLeft !== null && timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-gray-900'}`}>
                  {timeLeft !== null ? formatTime(timeLeft) : '00:00'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-12 relative overflow-y-auto custom-scrollbar">
        <div className="max-w-[1900px] mx-auto flex flex-col gap-16">
          {/* Layout Customization Controls */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-12">
            <div className="flex items-center gap-4 flex-1">
              <span className="text-sm font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">테이블 높이</span>
              <input 
                type="range" 
                min="60" 
                max="200" 
                value={cardHeight} 
                onChange={(e) => setCardHeight(parseInt(e.target.value))}
                className="flex-1 h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-gray-900"
              />
              <span className="text-lg font-mono font-bold text-gray-900 w-12">{cardHeight}px</span>
            </div>
            <div className="w-px h-8 bg-gray-100" />
            <div className="flex items-center gap-4 flex-1">
              <span className="text-sm font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">글씨 크기</span>
              <input 
                type="range" 
                min="12" 
                max="64" 
                value={cardFontSize} 
                onChange={(e) => setCardFontSize(parseInt(e.target.value))}
                className="flex-1 h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-gray-900"
              />
              <span className="text-lg font-mono font-bold text-gray-900 w-12">{cardFontSize}px</span>
            </div>
            <button 
              onClick={() => {
                setCardHeight(100);
                setCardFontSize(24);
              }}
              className="text-xs font-black text-gray-400 hover:text-gray-900 transition-colors uppercase tracking-widest"
            >
              초기화
            </button>
          </div>

          <AnimatePresence>
            {showFinished && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-md"
              >
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="bg-white p-20 rounded-[4rem] shadow-2xl border-[16px] border-red-50 text-center"
                >
                  <h2 className="text-[12rem] font-black text-red-500 leading-none tracking-tighter mb-8">종료</h2>
                  <p className="text-4xl text-gray-400 font-medium">면접 준비를 모두 마쳐주시기 바랍니다.</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Seat Map Grid - Single Row for A, B, C, D */}
          <div className="grid grid-cols-4 gap-12">
            {['A조', 'B조', 'C조', 'D조'].map((group, groupIdx) => (
              <div key={group} className="flex flex-col gap-8 relative">
                {/* Arrow Indicator between B and C */}
                {groupIdx === 2 && (
                  <div className="absolute -left-6 top-1/2 -translate-y-1/2 -translate-x-full flex flex-col items-center text-gray-300">
                    <ArrowUp className="w-12 h-12 stroke-[3px]" />
                    <span className="text-xs font-black whitespace-nowrap mt-2">단상 방향</span>
                  </div>
                )}

                <div className="flex items-center justify-center py-6 bg-gray-900 rounded-3xl shadow-xl">
                  <span className="text-4xl font-black text-white tracking-widest">{group}</span>
                </div>
                
                <div className="flex flex-col gap-8">
                  {/* Top Row (A-D) - 1x4 Layout */}
                  <div className="grid grid-cols-4 gap-2">
                    {['A', 'B', 'C', 'D'].map(order => (
                      <div key={order}>
                        <SeatCard 
                          order={order} 
                          person={getInterviewee(group, order)} 
                          height={cardHeight}
                          fontSize={cardFontSize}
                          onNameChange={(newName) => {
                            const p = getInterviewee(group, order);
                            if (p) updateIntervieweeName(p.id, newName);
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Divider */}
                  <div className="flex items-center gap-4 opacity-10">
                    <div className="h-px bg-gray-900 flex-1" />
                    <div className="w-2 h-2 rounded-full bg-gray-900" />
                    <div className="h-px bg-gray-900 flex-1" />
                  </div>

                  {/* Bottom Row (E-H) - 1x4 Layout */}
                  <div className="grid grid-cols-4 gap-2">
                    {['E', 'F', 'G', 'H'].map(order => (
                      <div key={order}>
                        <SeatCard 
                          order={order} 
                          person={getInterviewee(group, order)} 
                          height={cardHeight}
                          fontSize={cardFontSize}
                          onNameChange={(newName) => {
                            const p = getInterviewee(group, order);
                            if (p) updateIntervieweeName(p.id, newName);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Announcements Section - Now inside the scrollable flow */}
          <section className="mt-12 bg-white border border-gray-100 p-12 rounded-[3rem] shadow-sm">
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-6">
                <div className="bg-gray-900 p-4 rounded-2xl text-white shadow-lg">
                  <Speaker className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-black text-gray-900 tracking-tight">안내사항</h3>
                <div className="flex gap-2 ml-8">
                  <button
                    onClick={playAllTTS}
                    className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-xl transition-all ${
                      isTtsPlaying 
                      ? 'bg-red-50 text-red-500 border border-red-100' 
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    {isTtsPlaying ? <VolumeX className="w-7 h-7" /> : <Volume2 className="w-7 h-7" />}
                    {isTtsPlaying ? '방송 중단' : '전체 안내 방송'}
                  </button>
                  {isTtsPlaying && (
                    <button
                      onClick={() => {
                        window.speechSynthesis.cancel();
                        setIsTtsPlaying(false);
                      }}
                      className="bg-red-500 text-white px-6 py-4 rounded-2xl font-black text-xl hover:bg-red-600 transition-all"
                    >
                      강제 중지
                    </button>
                  )}
                </div>
              </div>

              <div className="flex gap-4">
                <input
                  type="text"
                  value={newAnnouncement}
                  onChange={(e) => setNewAnnouncement(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addAnnouncement()}
                  placeholder="안내사항 입력..."
                  className="w-[35rem] bg-gray-50 border-2 border-gray-100 rounded-2xl px-8 py-4 text-xl focus:border-gray-900 focus:bg-white focus:outline-none transition-all"
                />
                <button
                  onClick={addAnnouncement}
                  className="bg-gray-900 text-white p-4 rounded-2xl hover:bg-black transition-all shadow-lg active:scale-95"
                >
                  <Plus className="w-10 h-10" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <AnimatePresence mode="popLayout">
                {announcements.map((a, idx) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="flex items-center justify-between bg-gray-50 p-8 rounded-[2rem] border border-gray-100 group hover:border-gray-300 hover:shadow-xl transition-all"
                  >
                    <div className="flex items-center gap-8 flex-1">
                      <span className="flex items-center justify-center w-14 h-14 bg-white rounded-2xl text-gray-400 font-black text-3xl shadow-sm">
                        {idx + 1}
                      </span>
                      <p className="text-3xl font-bold text-gray-800">{a.text}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => playSingleTTS(a.text)}
                        className="p-4 bg-white rounded-2xl text-gray-400 hover:text-gray-900 hover:shadow-md transition-all"
                        title="개별 방송"
                      >
                        <Volume2 className="w-8 h-8" />
                      </button>
                      <button
                        onClick={() => deleteAnnouncement(a.id)}
                        className="text-gray-200 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 p-4"
                      >
                        <Trash2 className="w-10 h-10" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {announcements.length === 0 && (
                <div className="text-center py-20 text-gray-300 italic text-2xl">
                  등록된 안내사항이 없습니다.
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

interface SeatCardProps {
  order: string;
  person?: Interviewee;
  height: number;
  fontSize: number;
  onNameChange: (newName: string) => void;
}

function SeatCard({ order, person, height, fontSize, onNameChange }: SeatCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(person?.name || '');

  useEffect(() => {
    setTempName(person?.name || '');
  }, [person?.name]);

  const handleSubmit = () => {
    onNameChange(tempName);
    setIsEditing(false);
  };

  return (
    <motion.div
      layout
      style={{ height: `${height}px` }}
      className={`relative rounded-xl border transition-all flex flex-col items-center justify-center p-3 ${
        person 
        ? 'bg-white border-gray-100 shadow-sm hover:shadow-lg hover:border-gray-900 cursor-pointer' 
        : 'bg-gray-50/30 border-dashed border-gray-100 opacity-30'
      }`}
      onClick={() => person && !isEditing && setIsEditing(true)}
    >
      <div className="absolute top-1.5 left-2 text-[8px] font-black text-gray-300">
        {order}
      </div>
      {person ? (
        isEditing ? (
          <input
            autoFocus
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onBlur={handleSubmit}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            className="w-full bg-gray-50 border-none text-center font-black focus:ring-0 p-0"
            style={{ fontSize: `${fontSize}px` }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <div 
            className="font-black text-gray-900 tracking-tighter truncate w-full text-center px-1 leading-tight"
            style={{ fontSize: `${fontSize}px` }}
          >
            {person.name}
          </div>
        )
      ) : (
        <div className="text-gray-200 font-black text-[8px] tracking-widest uppercase">Empty</div>
      )}
    </motion.div>
  );
}
