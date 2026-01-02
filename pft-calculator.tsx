import React, { useState, useEffect } from 'react';
import { Calculator, TrendingUp, Trash2 } from 'lucide-react';

const PFTCalculator = () => {
  const [runMinutes, setRunMinutes] = useState('');
  const [runSeconds, setRunSeconds] = useState('');
  const [pushups, setPushups] = useState('');
  const [plankMinutes, setPlankMinutes] = useState('');
  const [plankSeconds, setPlankSeconds] = useState('');
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const stored = await window.storage.list('pft:');
        if (stored && stored.keys) {
          const entries = await Promise.all(
            stored.keys.map(async (key) => {
              try {
                const result = await window.storage.get(key);
                return result ? JSON.parse(result.value) : null;
              } catch {
                return null;
              }
            })
          );
          setHistory(entries.filter(e => e !== null).sort((a, b) => b.timestamp - a.timestamp));
        }
      } catch (err) {
        console.log('No saved history found');
      }
    };
    loadHistory();
  }, []);

  const getRunScore = (totalSeconds) => {
    const runScores = {
      1080: 100, 1090: 99, 1100: 98, 1110: 97, 1120: 96, 1130: 95,
      1140: 94, 1150: 93, 1160: 92, 1170: 91, 1180: 90, 1190: 89,
      1200: 88, 1210: 87, 1220: 86, 1230: 84, 1240: 83, 1250: 82,
      1260: 81, 1270: 80, 1280: 79, 1290: 78, 1300: 77, 1310: 76,
      1320: 75, 1330: 74, 1340: 73, 1350: 72, 1360: 71, 1370: 70,
      1380: 69, 1390: 68, 1400: 67, 1410: 66, 1420: 65, 1430: 64,
      1440: 63, 1450: 62, 1460: 61, 1470: 60, 1480: 59, 1490: 58,
      1500: 57, 1510: 56, 1520: 54, 1530: 53, 1540: 52, 1550: 51,
      1560: 50, 1570: 49, 1580: 48, 1590: 47, 1600: 46, 1610: 45,
      1620: 44, 1630: 43, 1640: 42, 1650: 41, 1660: 40
    };
    
    for (let time = 1080; time <= 1660; time += 10) {
      if (totalSeconds <= time) return runScores[time];
    }
    return 40;
  };

  const getPushupScore = (reps) => {
    const pushupScores = {
      23: 100, 22: 97, 21: 93, 20: 100, 19: 96, 18: 93, 17: 89, 16: 85,
      15: 81, 14: 78, 13: 74, 12: 70, 11: 66, 10: 63, 9: 59, 8: 55,
      7: 51, 6: 48, 5: 44, 4: 40
    };
    
    if (reps >= 20) return 100;
    if (reps < 4) return 40;
    return pushupScores[reps] || 40;
  };

  const getPlankScore = (totalSeconds) => {
    const plankScores = {
      225: 100, 223: 99, 220: 98, 218: 97, 215: 96, 213: 95, 210: 94,
      207: 93, 205: 92, 202: 91, 200: 90, 197: 89, 194: 88, 192: 87,
      189: 86, 187: 85, 184: 84, 182: 83, 179: 82, 176: 81, 174: 80,
      171: 79, 169: 78, 166: 77, 164: 76, 161: 75, 158: 74, 156: 73,
      153: 72, 151: 71, 148: 70, 145: 69, 143: 68, 140: 67, 138: 66,
      135: 65, 132: 64, 130: 63, 127: 62, 125: 61, 122: 60, 120: 59,
      117: 58, 114: 57, 112: 56, 109: 55, 107: 54, 104: 53, 102: 52,
      99: 51, 96: 50, 94: 49, 91: 48, 89: 47, 86: 46, 83: 45, 81: 44,
      78: 43, 76: 42, 73: 41, 70: 40
    };
    
    for (let time = 225; time >= 70; time--) {
      if (totalSeconds >= time) return plankScores[time] || 40;
    }
    return 40;
  };

  const calculateScore = () => {
    const runTime = parseInt(runMinutes || 0) * 60 + parseInt(runSeconds || 0);
    const pushupsCount = parseInt(pushups || 0);
    const plankTime = parseInt(plankMinutes || 0) * 60 + parseInt(plankSeconds || 0);

    if (runTime === 0 || pushupsCount === 0 || plankTime === 0) {
      alert('Please fill in all fields');
      return;
    }

    const runScore = getRunScore(runTime);
    const pushupScore = getPushupScore(pushupsCount);
    const plankScore = getPlankScore(plankTime);
    const totalScore = runScore + pushupScore + plankScore;

    setResults({
      runScore,
      pushupScore,
      plankScore,
      totalScore,
      runTime: `${runMinutes}:${runSeconds.padStart(2, '0')}`,
      pushups: pushupsCount,
      plankTime: `${plankMinutes}:${plankSeconds.padStart(2, '0')}`
    });
  };

  const saveResult = async () => {
    if (!results) return;

    const entry = {
      ...results,
      timestamp: Date.now(),
      date: new Date().toLocaleDateString()
    };

    try {
      await window.storage.set(`pft:${entry.timestamp}`, JSON.stringify(entry));
      setHistory([entry, ...history]);
      alert('Result saved!');
    } catch (err) {
      alert('Failed to save result');
    }
  };

  const deleteEntry = async (timestamp) => {
    try {
      await window.storage.delete(`pft:${timestamp}`);
      setHistory(history.filter(h => h.timestamp !== timestamp));
    } catch (err) {
      alert('Failed to delete entry');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Calculator className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">PFT Score Calculator</h1>
          </div>
          <p className="text-sm text-gray-600 mb-6">Male, Age 17-20</p>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">3 Mile Run Time</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={runMinutes}
                  onChange={(e) => setRunMinutes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="number"
                  placeholder="Sec"
                  value={runSeconds}
                  onChange={(e) => setRunSeconds(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Push-ups</label>
              <input
                type="number"
                placeholder="Reps"
                value={pushups}
                onChange={(e) => setPushups(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Plank Time</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={plankMinutes}
                  onChange={(e) => setPlankMinutes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="number"
                  placeholder="Sec"
                  value={plankSeconds}
                  onChange={(e) => setPlankSeconds(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <button
            onClick={calculateScore}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
          >
            Calculate Score
          </button>

          {results && (
            <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border-2 border-green-300">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Your Results</h2>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Run</p>
                  <p className="text-2xl font-bold text-blue-600">{results.runScore}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Push-ups</p>
                  <p className="text-2xl font-bold text-blue-600">{results.pushupScore}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Plank</p>
                  <p className="text-2xl font-bold text-blue-600">{results.plankScore}</p>
                </div>
              </div>
              <div className="text-center py-3 bg-white rounded-lg">
                <p className="text-sm text-gray-600">Total Score</p>
                <p className="text-4xl font-bold text-green-600">{results.totalScore}</p>
                <p className="text-xs text-gray-500 mt-1">out of 300</p>
              </div>
              <button
                onClick={saveResult}
                className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Save Result
              </button>
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div className="bg-white rounded-lg shadow-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-800">Progress History</h2>
            </div>
            <div className="space-y-3">
              {history.map((entry) => (
                <div
                  key={entry.timestamp}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{entry.date}</p>
                    <p className="text-sm text-gray-600">
                      Run: {entry.runTime} ({entry.runScore}) | Push-ups: {entry.pushups} ({entry.pushupScore}) | Plank: {entry.plankTime} ({entry.plankScore})
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-blue-600">{entry.totalScore}</span>
                    <button
                      onClick={() => deleteEntry(entry.timestamp)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PFTCalculator;