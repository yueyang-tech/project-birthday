'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { 
  Cake, 
  Camera, 
  Heart, 
  Sparkles, 
  Gift, 
  Calendar,
  Upload,
  TreePine,
  Clock,
  Archive,
  Filter,
  ArrowLeftRight,
  ImageIcon
} from 'lucide-react';
import confetti from 'canvas-confetti';

// Design tokens
const colors = {
  primary: 'from-pink-500 to-violet-500',
  secondary: 'from-amber-400 to-orange-500',
  accent: 'from-emerald-400 to-teal-500',
  warm: 'from-rose-400 to-pink-500',
  cool: 'from-blue-400 to-indigo-500',
};

const animations = {
  duration: { fast: 0.2, normal: 0.3, slow: 0.5 },
  easing: 'ease-out',
};

// Types
interface BirthdayCard {
  id: string;
  name: string;
  age: number;
  message?: string;
  theme: string;
  createdAt: Date;
}

interface PhotoMemory {
  id: string;
  url: string;
  caption: string;
  year: number;
  createdAt: Date;
}

interface Wish {
  id: string;
  text: string;
  year: number;
  fulfilled: boolean;
  createdAt: Date;
}

interface MemoryCapsule {
  id: string;
  title: string;
  content: string;
  images: string[];
  year: number;
  openDate: Date;
  opened: boolean;
}

// Main Component
export default function BirthdayMagic() {
  const [activeTab, setActiveTab] = useState('cards');
  const [cards, setCards] = useState<BirthdayCard[]>([]);
  const [, setPhotos] = useState<PhotoMemory[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [capsules, setCapsules] = useState<MemoryCapsule[]>([]);
  const [showFireworks, setShowFireworks] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Birthday Card Generator
  const [cardForm, setCardForm] = useState({
    name: '',
    age: '',
    message: '',
    theme: 'gradient'
  });

  // Photo upload states
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [collageShape, setCollageShape] = useState('heart');

  // Interactive candles state
  const [candles, setCandles] = useState(Array(5).fill(true));
  const [allBlown, setAllBlown] = useState(false);

  // Age calculator state
  const [birthDate, setBirthDate] = useState('');
  const [ageStats, setAgeStats] = useState<{
    years: number;
    days: number;
    hours: number;
    minutes: number;
    nextBirthday: number;
  } | null>(null);

  // Wish tree state
  const [newWish, setNewWish] = useState('');

  // Memory capsule state
  const [capsuleForm, setCapsuleForm] = useState({
    title: '',
    content: '',
    year: new Date().getFullYear(),
    openDate: ''
  });

  useEffect(() => {
    // Load data from localStorage
    const savedCards = localStorage.getItem('birthday-cards');
    const savedPhotos = localStorage.getItem('birthday-photos');
    const savedWishes = localStorage.getItem('birthday-wishes');
    const savedCapsules = localStorage.getItem('memory-capsules');

    if (savedCards) setCards(JSON.parse(savedCards));
    if (savedPhotos) setPhotos(JSON.parse(savedPhotos));
    if (savedWishes) setWishes(JSON.parse(savedWishes));
    if (savedCapsules) setCapsules(JSON.parse(savedCapsules));
  }, []);

  const saveToStorage = (key: string, data: unknown) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const triggerFireworks = () => {
    setShowFireworks(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
    setTimeout(() => setShowFireworks(false), 3000);
  };

  const generateCard = () => {
    if (!cardForm.name || !cardForm.age) return;
    
    const newCard: BirthdayCard = {
      id: Date.now().toString(),
      name: cardForm.name,
      age: parseInt(cardForm.age),
      message: cardForm.message,
      theme: cardForm.theme,
      createdAt: new Date()
    };
    
    const updatedCards = [...cards, newCard];
    setCards(updatedCards);
    saveToStorage('birthday-cards', updatedCards);
    
    triggerFireworks();
    setCardForm({ name: '', age: '', message: '', theme: 'gradient' });
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setUploadedPhotos(prev => [...prev, e.target?.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const blowCandle = (index: number) => {
    const newCandles = [...candles];
    newCandles[index] = false;
    setCandles(newCandles);
    
    if (newCandles.every(candle => !candle)) {
      setAllBlown(true);
      triggerFireworks();
    }
  };

  const resetCandles = () => {
    setCandles(Array(5).fill(true));
    setAllBlown(false);
  };

  const calculateAge = () => {
    if (!birthDate) return;
    
    const birth = new Date(birthDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - birth.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    const diffMinutes = Math.ceil(diffTime / (1000 * 60));
    
    setAgeStats({
      years: Math.floor(diffDays / 365),
      days: diffDays,
      hours: diffHours,
      minutes: diffMinutes,
      nextBirthday: calculateNextBirthday(birth)
    });
  };

  const calculateNextBirthday = (birthDate: Date) => {
    const now = new Date();
    const nextBirthday = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate());
    
    if (nextBirthday < now) {
      nextBirthday.setFullYear(now.getFullYear() + 1);
    }
    
    const diffTime = nextBirthday.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  const addWish = () => {
    if (!newWish.trim()) return;
    
    const wish: Wish = {
      id: Date.now().toString(),
      text: newWish,
      year: new Date().getFullYear(),
      fulfilled: false,
      createdAt: new Date()
    };
    
    const updatedWishes = [...wishes, wish];
    setWishes(updatedWishes);
    saveToStorage('birthday-wishes', updatedWishes);
    setNewWish('');
  };

  const createCapsule = () => {
    if (!capsuleForm.title || !capsuleForm.content) return;
    
    const capsule: MemoryCapsule = {
      id: Date.now().toString(),
      title: capsuleForm.title,
      content: capsuleForm.content,
      images: uploadedPhotos,
      year: capsuleForm.year,
      openDate: new Date(capsuleForm.openDate),
      opened: false
    };
    
    const updatedCapsules = [...capsules, capsule];
    setCapsules(updatedCapsules);
    saveToStorage('memory-capsules', updatedCapsules);
    
    setCapsuleForm({ title: '', content: '', year: new Date().getFullYear(), openDate: '' });
    setUploadedPhotos([]);
  };

  const tabs = [
    { id: 'cards', label: '动态贺卡', icon: Cake },
    { id: 'photos', label: '照片拼贴', icon: Camera },
    { id: 'interactive', label: '互动许愿', icon: Heart },
    { id: 'timeline', label: '时光轴', icon: Calendar },
    { id: 'filters', label: '滤镜工厂', icon: Filter },
    { id: 'compare', label: '成长对比', icon: ArrowLeftRight },
    { id: 'wishes', label: '愿望树', icon: TreePine },
    { id: 'calculator', label: '年龄计算器', icon: Clock },
    { id: 'capsule', label: '回忆胶囊', icon: Archive }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50">
      {/* Header */}
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: animations.duration.normal }}
        className="bg-white/80 backdrop-blur-sm border-b border-purple-100 sticky top-0 z-50"
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              className="flex items-center space-x-3"
              whileHover={{ scale: 1.05 }}
            >
              <div className={`p-3 rounded-xl bg-gradient-to-r ${colors.primary} text-white`}>
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Birthday Magic
                </h1>
                <p className="text-sm text-gray-600">生日魔法坊 - 创造专属的生日回忆</p>
              </div>
            </motion.div>
            
            <motion.button
              onClick={triggerFireworks}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`px-6 py-2 rounded-full bg-gradient-to-r ${colors.secondary} text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300`}
            >
              <Gift className="w-4 h-4 inline mr-2" />
              庆祝一下
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Navigation Tabs */}
      <div className="container mx-auto px-6 py-6">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-2 border border-white/20 shadow-lg">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? `bg-gradient-to-r ${colors.primary} text-white shadow-lg`
                      : 'text-gray-600 hover:bg-white/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm">{tab.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 pb-12">
        <AnimatePresence mode="wait">
          {activeTab === 'cards' && (
            <motion.div
              key="cards"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: animations.duration.normal }}
              className="space-y-8"
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <Cake className="w-6 h-6 mr-3 text-pink-500" />
                  动态生日贺卡生成器
                </h2>
                
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Card Form */}
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        生日人姓名
                      </label>
                      <input
                        type="text"
                        value={cardForm.name}
                        onChange={(e) => setCardForm({...cardForm, name: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="输入姓名..."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        年龄
                      </label>
                      <input
                        type="number"
                        value={cardForm.age}
                        onChange={(e) => setCardForm({...cardForm, age: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="输入年龄..."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        祝福语 (可选)
                      </label>
                      <textarea
                        value={cardForm.message}
                        onChange={(e) => setCardForm({...cardForm, message: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent h-24"
                        placeholder="写下你的祝福..."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        主题风格
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { id: 'gradient', name: '渐变彩虹', color: colors.primary },
                          { id: 'warm', name: '温暖橙红', color: colors.warm },
                          { id: 'cool', name: '清爽蓝绿', color: colors.cool },
                          { id: 'gold', name: '金色奢华', color: colors.secondary }
                        ].map((theme) => (
                          <button
                            key={theme.id}
                            onClick={() => setCardForm({...cardForm, theme: theme.id})}
                            className={`p-3 rounded-xl border-2 transition-all duration-300 ${
                              cardForm.theme === theme.id
                                ? 'border-purple-500 shadow-lg'
                                : 'border-gray-200 hover:border-purple-300'
                            }`}
                          >
                            <div className={`w-full h-8 rounded-lg bg-gradient-to-r ${theme.color} mb-2`} />
                            <span className="text-sm font-medium">{theme.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <motion.button
                      onClick={generateCard}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full py-4 rounded-xl bg-gradient-to-r ${colors.primary} text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300`}
                    >
                      🎉 生成贺卡
                    </motion.button>
                  </div>
                  
                  {/* Card Preview */}
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-800">预览效果</h3>
                    {cardForm.name && cardForm.age && (
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={`relative p-8 rounded-2xl bg-gradient-to-br ${
                          cardForm.theme === 'gradient' ? colors.primary :
                          cardForm.theme === 'warm' ? colors.warm :
                          cardForm.theme === 'cool' ? colors.cool :
                          colors.secondary
                        } text-white shadow-2xl overflow-hidden`}
                      >
                        {/* Animated background elements */}
                        <div className="absolute inset-0 opacity-20">
                          {[...Array(20)].map((_, i) => (
                            <motion.div
                              key={i}
                              className="absolute w-2 h-2 bg-white rounded-full"
                              animate={{
                                x: [0, Math.random() * 300],
                                y: [0, Math.random() * 200],
                                opacity: [0, 1, 0],
                              }}
                              transition={{
                                duration: 3,
                                repeat: Infinity,
                                delay: i * 0.1,
                              }}
                              style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                              }}
                            />
                          ))}
                        </div>
                        
                        <div className="relative z-10 text-center">
                          <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="text-6xl mb-4"
                          >
                            🎂
                          </motion.div>
                          <h2 className="text-3xl font-bold mb-2">生日快乐!</h2>
                          <h3 className="text-2xl mb-4">{cardForm.name}</h3>
                          <div className="text-6xl font-bold mb-4">{cardForm.age}</div>
                          {cardForm.message && (
                            <p className="text-lg italic opacity-90">{cardForm.message}</p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Generated Cards Gallery */}
              {cards.length > 0 && (
                <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">已生成的贺卡</h3>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {cards.map((card) => (
                      <motion.div
                        key={card.id}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ scale: 1.05 }}
                        className={`p-6 rounded-xl bg-gradient-to-br ${
                          card.theme === 'gradient' ? colors.primary :
                          card.theme === 'warm' ? colors.warm :
                          card.theme === 'cool' ? colors.cool :
                          colors.secondary
                        } text-white shadow-lg cursor-pointer`}
                      >
                        <div className="text-center">
                          <div className="text-2xl mb-2">🎂</div>
                          <h4 className="font-bold text-lg">{card.name}</h4>
                          <div className="text-2xl font-bold">{card.age}岁</div>
                          {card.message && (
                            <p className="text-sm opacity-90 mt-2">{card.message}</p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'photos' && (
            <motion.div
              key="photos"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <Camera className="w-6 h-6 mr-3 text-blue-500" />
                  照片拼贴贺卡
                </h2>
                
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        上传照片
                      </label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 transition-colors duration-300 flex items-center justify-center space-x-2"
                      >
                        <Upload className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-600">点击上传照片</span>
                      </button>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        拼贴形状
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: 'heart', name: '爱心形', icon: '💖' },
                          { id: 'star', name: '星形', icon: '⭐' },
                          { id: 'circle', name: '圆形', icon: '⭕' }
                        ].map((shape) => (
                          <button
                            key={shape.id}
                            onClick={() => setCollageShape(shape.id)}
                            className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                              collageShape === shape.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-blue-300'
                            }`}
                          >
                            <div className="text-2xl mb-1">{shape.icon}</div>
                            <span className="text-sm font-medium">{shape.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {uploadedPhotos.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {uploadedPhotos.map((photo, index) => (
                          <Image
                            key={index}
                            src={photo}
                            alt={`Uploaded ${index}`}
                            width={100}
                            height={80}
                            className="w-full h-20 object-cover rounded-lg"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-800">拼贴预览</h3>
                    {uploadedPhotos.length > 0 && (
                      <div className="relative bg-gradient-to-br from-pink-100 to-purple-100 rounded-2xl p-8 min-h-80 flex items-center justify-center">
                        <div className={`relative ${
                          collageShape === 'heart' ? 'heart-shape' :
                          collageShape === 'star' ? 'star-shape' :
                          'circle-shape'
                        }`}>
                          {uploadedPhotos.slice(0, 6).map((photo, index) => (
                            <motion.img
                              key={index}
                              src={photo}
                              alt={`Collage ${index}`}
                              initial={{ scale: 0, rotate: -180 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="absolute w-16 h-16 object-cover rounded-lg shadow-lg border-2 border-white"
                              style={{
                                left: `${(index * 60) % 200}px`,
                                top: `${Math.floor(index / 3) * 70}px`,
                                transform: `rotate(${index * 15}deg)`
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'interactive' && (
            <motion.div
              key="interactive"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <Heart className="w-6 h-6 mr-3 text-red-500" />
                  互动许愿贺卡
                </h2>
                
                <div className="text-center space-y-8">
                  <div className="relative bg-gradient-to-br from-yellow-200 to-orange-200 rounded-2xl p-12 mx-auto max-w-md">
                    <h3 className="text-2xl font-bold text-gray-800 mb-8">🎂 生日蛋糕</h3>
                    
                    <div className="flex justify-center space-x-4 mb-8">
                      {candles.map((isLit, index) => (
                        <motion.button
                          key={index}
                          onClick={() => blowCandle(index)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className={`text-4xl transition-all duration-300 ${
                            isLit ? 'filter-none' : 'grayscale opacity-50'
                          }`}
                        >
                          {isLit ? '🕯️' : '💨'}
                        </motion.button>
                      ))}
                    </div>
                    
                    {allBlown && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-center"
                      >
                        <div className="text-6xl mb-4">🎉</div>
                        <h4 className="text-xl font-bold text-purple-600">愿望成真!</h4>
                        <p className="text-gray-600 mt-2">所有蜡烛都被吹灭了</p>
                      </motion.div>
                    )}
                    
                    <button
                      onClick={resetCandles}
                      className="mt-6 px-6 py-2 bg-purple-500 text-white rounded-full hover:bg-purple-600 transition-colors duration-300"
                    >
                      重新点燃
                    </button>
                  </div>
                  
                  <div className="max-w-md mx-auto">
                    <p className="text-gray-600 text-sm">
                      点击蜡烛来&quot;吹灭&quot;它们，当所有蜡烛都熄灭时，你的愿望就会成真！
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'timeline' && (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <Calendar className="w-6 h-6 mr-3 text-green-500" />
                  生日时光轴
                </h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      上传生日照片
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>
                  
                  {uploadedPhotos.length > 0 && (
                    <div className="relative">
                      <div className="absolute left-1/2 transform -translate-x-0.5 h-full w-0.5 bg-gradient-to-b from-green-400 to-blue-500"></div>
                      
                      <div className="space-y-8">
                        {uploadedPhotos.map((photo, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.2 }}
                            className={`flex items-center ${
                              index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
                            }`}
                          >
                            <div className={`flex-1 ${index % 2 === 0 ? 'pr-8' : 'pl-8'}`}>
                              <div className="bg-white rounded-xl p-4 shadow-lg">
                                <Image
                                  src={photo}
                                  alt={`Memory ${index + 1}`}
                                  width={300}
                                  height={192}
                                  className="w-full h-48 object-cover rounded-lg mb-3"
                                />
                                <h4 className="font-semibold text-gray-800">
                                  第 {index + 1} 个回忆
                                </h4>
                                <p className="text-sm text-gray-600">
                                  {new Date().getFullYear() - index} 年
                                </p>
                              </div>
                            </div>
                            
                            <div className="relative z-10">
                              <div className="w-4 h-4 bg-white border-4 border-green-500 rounded-full"></div>
                            </div>
                            
                            <div className="flex-1"></div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'filters' && (
            <motion.div
              key="filters"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <Filter className="w-6 h-6 mr-3 text-purple-500" />
                  照片滤镜工厂
                </h2>
                
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        上传照片
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        选择滤镜
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { id: 'golden', name: '金色光晕', filter: 'sepia(100%) saturate(200%) hue-rotate(15deg)' },
                          { id: 'rainbow', name: '彩虹边框', filter: 'saturate(150%) contrast(120%)' },
                          { id: 'vintage', name: '复古怀旧', filter: 'sepia(50%) contrast(120%) brightness(110%)' },
                          { id: 'dreamy', name: '梦幻粉色', filter: 'hue-rotate(300deg) saturate(120%)' }
                        ].map((filterOption) => (
                          <button
                            key={filterOption.id}
                            className="p-3 rounded-xl border border-gray-200 hover:border-purple-500 transition-all duration-300 text-center"
                          >
                            <div className="text-sm font-medium">{filterOption.name}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-800">滤镜预览</h3>
                    {uploadedPhotos.length > 0 && (
                      <div className="space-y-4">
                        {uploadedPhotos.slice(0, 1).map((photo, index) => (
                          <div key={index} className="relative">
                            <Image
                              src={photo}
                              alt="Filtered"
                              width={400}
                              height={256}
                              className="w-full h-64 object-cover rounded-xl"
                              style={{ filter: 'sepia(100%) saturate(200%) hue-rotate(15deg)' }}
                            />
                            <div className="absolute inset-0 rounded-xl border-4 border-yellow-400 opacity-50"></div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'compare' && (
            <motion.div
              key="compare"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <ArrowLeftRight className="w-6 h-6 mr-3 text-indigo-500" />
                  成长对比器
                </h2>
                
                <div className="text-center space-y-8">
                  <p className="text-gray-600">上传不同年份的生日照片，创建&quot;一年又一年&quot;的对比展示</p>
                  
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-800">以前的照片</h3>
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 h-64 flex items-center justify-center">
                        <div className="text-center">
                          <ImageIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-500">点击上传以前的照片</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-800">现在的照片</h3>
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 h-64 flex items-center justify-center">
                        <div className="text-center">
                          <ImageIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-500">点击上传现在的照片</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-8 p-6 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-xl">
                    <h4 className="text-xl font-bold text-gray-800 mb-4">时光对比</h4>
                    <p className="text-gray-600">时间见证成长，每一年都是新的自己 ✨</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'wishes' && (
            <motion.div
              key="wishes"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <TreePine className="w-6 h-6 mr-3 text-green-600" />
                  生日愿望树
                </h2>
                
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        许下新愿望
                      </label>
                      <textarea
                        value={newWish}
                        onChange={(e) => setNewWish(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent h-24"
                        placeholder="写下你的生日愿望..."
                      />
                    </div>
                    
                    <motion.button
                      onClick={addWish}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      🌟 添加到愿望树
                    </motion.button>
                    
                    {wishes.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-gray-800">愿望列表</h3>
                        {wishes.map((wish) => (
                          <motion.div
                            key={wish.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`p-4 rounded-xl border-l-4 ${
                              wish.fulfilled ? 'border-green-500 bg-green-50' : 'border-yellow-500 bg-yellow-50'
                            }`}
                          >
                            <p className="text-sm text-gray-700">{wish.text}</p>
                            <div className="flex justify-between items-center mt-2">
                              <span className="text-xs text-gray-500">{wish.year}年</span>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                wish.fulfilled ? 'bg-green-200 text-green-700' : 'bg-yellow-200 text-yellow-700'
                              }`}>
                                {wish.fulfilled ? '已实现' : '许愿中'}
                              </span>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-center">
                    <motion.div
                      className="relative"
                      animate={{ rotate: [0, 1, -1, 0] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    >
                      <div className="text-8xl">🌳</div>
                      {wishes.map((_, index) => (
                        <motion.div
                          key={index}
                          className="absolute text-2xl"
                          animate={{
                            scale: [1, 1.2, 1],
                            rotate: [0, 360],
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                            delay: index * 0.5,
                          }}
                          style={{
                            left: `${20 + (index % 3) * 30}px`,
                            top: `${20 + Math.floor(index / 3) * 40}px`,
                          }}
                        >
                          ⭐
                        </motion.div>
                      ))}
                    </motion.div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'calculator' && (
            <motion.div
              key="calculator"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <Clock className="w-6 h-6 mr-3 text-blue-600" />
                  年龄计算器艺术版
                </h2>
                
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        选择出生日期
                      </label>
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <motion.button
                      onClick={calculateAge}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      🎯 计算我的人生数据
                    </motion.button>
                  </div>
                  
                  <div className="space-y-6">
                    {ageStats && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-4"
                      >
                        <h3 className="text-lg font-semibold text-gray-800">你的人生统计</h3>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-gradient-to-r from-pink-100 to-purple-100 p-4 rounded-xl text-center">
                            <div className="text-3xl font-bold text-purple-600">{ageStats.years}</div>
                            <div className="text-sm text-gray-600">岁</div>
                          </div>
                          
                          <div className="bg-gradient-to-r from-blue-100 to-indigo-100 p-4 rounded-xl text-center">
                            <div className="text-3xl font-bold text-indigo-600">{ageStats.days.toLocaleString()}</div>
                            <div className="text-sm text-gray-600">天</div>
                          </div>
                          
                          <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-4 rounded-xl text-center">
                            <div className="text-3xl font-bold text-emerald-600">{ageStats.hours.toLocaleString()}</div>
                            <div className="text-sm text-gray-600">小时</div>
                          </div>
                          
                          <div className="bg-gradient-to-r from-yellow-100 to-orange-100 p-4 rounded-xl text-center">
                            <div className="text-3xl font-bold text-orange-600">{ageStats.minutes.toLocaleString()}</div>
                            <div className="text-sm text-gray-600">分钟</div>
                          </div>
                        </div>
                        
                        <div className="bg-gradient-to-r from-rose-100 to-pink-100 p-6 rounded-xl text-center">
                          <h4 className="text-lg font-bold text-pink-600 mb-2">下个生日还有</h4>
                          <div className="text-4xl font-bold text-pink-700">{ageStats.nextBirthday}</div>
                          <div className="text-sm text-gray-600">天</div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'capsule' && (
            <motion.div
              key="capsule"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <Archive className="w-6 h-6 mr-3 text-amber-600" />
                  生日回忆胶囊
                </h2>
                
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        胶囊标题
                      </label>
                      <input
                        type="text"
                        value={capsuleForm.title}
                        onChange={(e) => setCapsuleForm({...capsuleForm, title: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        placeholder="给这个回忆胶囊起个名字..."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        回忆内容
                      </label>
                      <textarea
                        value={capsuleForm.content}
                        onChange={(e) => setCapsuleForm({...capsuleForm, content: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent h-32"
                        placeholder="写下你想保存的回忆..."
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          年份
                        </label>
                        <input
                          type="number"
                          value={capsuleForm.year}
                          onChange={(e) => setCapsuleForm({...capsuleForm, year: parseInt(e.target.value)})}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          开启日期
                        </label>
                        <input
                          type="date"
                          value={capsuleForm.openDate}
                          onChange={(e) => setCapsuleForm({...capsuleForm, openDate: e.target.value})}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    
                    <motion.button
                      onClick={createCapsule}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      📦 封存回忆胶囊
                    </motion.button>
                  </div>
                  
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-800">已封存的胶囊</h3>
                    
                    {capsules.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <Archive className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <p>还没有封存任何回忆胶囊</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {capsules.map((capsule) => {
                          const canOpen = new Date() >= new Date(capsule.openDate);
                          return (
                            <motion.div
                              key={capsule.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`p-6 rounded-xl border-2 ${
                                canOpen ? 'border-green-300 bg-green-50' : 'border-amber-300 bg-amber-50'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-bold text-gray-800">{capsule.title}</h4>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  canOpen ? 'bg-green-200 text-green-700' : 'bg-amber-200 text-amber-700'
                                }`}>
                                  {canOpen ? '可开启' : '封存中'}
                                </span>
                              </div>
                              
                              <p className="text-sm text-gray-600 mb-3">
                                {capsule.year}年的回忆
                              </p>
                              
                              {canOpen ? (
                                <div className="space-y-2">
                                  <p className="text-sm text-gray-700">{capsule.content}</p>
                                  <button className="text-green-600 text-sm font-medium hover:underline">
                                    📖 查看完整内容
                                  </button>
                                </div>
                              ) : (
                                <p className="text-sm text-gray-500">
                                  将在 {new Date(capsule.openDate).toLocaleDateString()} 开启
                                </p>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fireworks Animation */}
      <AnimatePresence>
        {showFireworks && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-50"
          >
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-4xl"
                initial={{
                  x: typeof window !== 'undefined' ? Math.random() * window.innerWidth : 0,
                  y: typeof window !== 'undefined' ? Math.random() * window.innerHeight : 0,
                  scale: 0,
                  rotate: 0,
                }}
                animate={{
                  scale: [0, 1, 0],
                  rotate: 360,
                  y: [0, -100, 0],
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.1,
                }}
              >
                🎆
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}