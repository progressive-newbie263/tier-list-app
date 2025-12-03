import React, { useState } from 'react';
import { Trash2, Download, Upload, Plus, X } from 'lucide-react';

const TierListApp = () => {
  const [tiers, setTiers] = useState([
    { id: 'S', name: 'S', color: 'bg-red-500', champions: [] },
    { id: 'A', name: 'A', color: 'bg-orange-500', champions: [] },
    { id: 'B', name: 'B', color: 'bg-yellow-500', champions: [] },
    { id: 'C', name: 'C', color: 'bg-green-500', champions: [] },
    { id: 'D', name: 'D', color: 'bg-blue-500', champions: [] },
  ]);

  const [unranked, setUnranked] = useState([
    { id: 1, name: 'Champion 1', image: 'https://via.placeholder.com/80/FF6B6B/ffffff?text=C1' },
    { id: 2, name: 'Champion 2', image: 'https://via.placeholder.com/80/4ECDC4/ffffff?text=C2' },
    { id: 3, name: 'Champion 3', image: 'https://via.placeholder.com/80/45B7D1/ffffff?text=C3' },
    { id: 4, name: 'Champion 4', image: 'https://via.placeholder.com/80/FFA07A/ffffff?text=C4' },
    { id: 5, name: 'Champion 5', image: 'https://via.placeholder.com/80/98D8C8/ffffff?text=C5' },
    { id: 6, name: 'Champion 6', image: 'https://via.placeholder.com/80/F7DC6F/ffffff?text=C6' },
  ]);

  const [draggedItem, setDraggedItem] = useState(null);
  const [dragSource, setDragSource] = useState(null);

  const handleDragStart = (champion, source) => {
    setDraggedItem(champion);
    setDragSource(source);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (targetTierId) => {
    if (!draggedItem) return;

    if (dragSource === 'unranked') {
      setUnranked(unranked.filter(c => c.id !== draggedItem.id));
      setTiers(tiers.map(tier => 
        tier.id === targetTierId 
          ? { ...tier, champions: [...tier.champions, draggedItem] }
          : tier
      ));
    } else if (dragSource === targetTierId) {
      return;
    } else {
      setTiers(tiers.map(tier => {
        if (tier.id === dragSource) {
          return { ...tier, champions: tier.champions.filter(c => c.id !== draggedItem.id) };
        }
        if (tier.id === targetTierId) {
          return { ...tier, champions: [...tier.champions, draggedItem] };
        }
        return tier;
      }));
    }

    setDraggedItem(null);
    setDragSource(null);
  };

  const handleDropToUnranked = () => {
    if (!draggedItem || dragSource === 'unranked') return;

    setTiers(tiers.map(tier => 
      tier.id === dragSource 
        ? { ...tier, champions: tier.champions.filter(c => c.id !== draggedItem.id) }
        : tier
    ));
    setUnranked([...unranked, draggedItem]);
    setDraggedItem(null);
    setDragSource(null);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newChampion = {
          id: Date.now() + Math.random(),
          name: file.name.split('.')[0],
          image: event.target.result
        };
        setUnranked(prev => [...prev, newChampion]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFromTier = (tierId, championId) => {
    setTiers(tiers.map(tier => 
      tier.id === tierId 
        ? { ...tier, champions: tier.champions.filter(c => c.id !== championId) }
        : tier
    ));
  };

  const removeFromUnranked = (championId) => {
    setUnranked(unranked.filter(c => c.id !== championId));
  };

  const resetAll = () => {
    const allChampions = tiers.flatMap(tier => tier.champions);
    setUnranked([...unranked, ...allChampions]);
    setTiers(tiers.map(tier => ({ ...tier, champions: [] })));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">Tier List Builder</h1>
          <p className="text-gray-300">Kéo thả các tướng để xếp hạng</p>
        </div>

        <div className="bg-gray-800 rounded-lg shadow-2xl p-6 mb-6">
          <div className="flex gap-4 mb-6">
            <label className="flex-1 cursor-pointer">
              <div className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition">
                <Upload size={20} />
                <span>Upload Hình Ảnh</span>
              </div>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
            <button
              onClick={resetAll}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition"
            >
              <Trash2 size={20} />
              <span>Reset All</span>
            </button>
          </div>

          {tiers.map(tier => (
            <div key={tier.id} className="flex mb-3 rounded-lg overflow-hidden shadow-lg">
              <div className={`${tier.color} w-24 flex items-center justify-center`}>
                <span className="text-white font-bold text-3xl">{tier.name}</span>
              </div>
              <div
                className="flex-1 bg-gray-700 p-4 min-h-[120px] flex flex-wrap gap-3 items-start"
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(tier.id)}
              >
                {tier.champions.map(champion => (
                  <div
                    key={champion.id}
                    draggable
                    onDragStart={() => handleDragStart(champion, tier.id)}
                    className="relative group cursor-move"
                  >
                    <img
                      src={champion.image}
                      alt={champion.name}
                      className="w-20 h-20 rounded-lg object-cover shadow-lg border-2 border-gray-600 hover:border-white transition"
                    />
                    <button
                      onClick={() => removeFromTier(tier.id, champion.id)}
                      className="absolute -top-2 -right-2 bg-red-600 rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                    >
                      <X size={14} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gray-800 rounded-lg shadow-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-4">Chưa Xếp Hạng</h2>
          <div
            className="bg-gray-700 p-4 rounded-lg min-h-[150px] flex flex-wrap gap-3"
            onDragOver={handleDragOver}
            onDrop={handleDropToUnranked}
          >
            {unranked.map(champion => (
              <div
                key={champion.id}
                draggable
                onDragStart={() => handleDragStart(champion, 'unranked')}
                className="relative group cursor-move"
              >
                <img
                  src={champion.image}
                  alt={champion.name}
                  className="w-20 h-20 rounded-lg object-cover shadow-lg border-2 border-gray-600 hover:border-white transition"
                />
                <button
                  onClick={() => removeFromUnranked(champion.id)}
                  className="absolute -top-2 -right-2 bg-red-600 rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                >
                  <X size={14} className="text-white" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TierListApp;