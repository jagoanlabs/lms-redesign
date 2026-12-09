import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { FaPlay, FaPause, FaExpand, FaCompress, FaTimes } from 'react-icons/fa';
import { LuPlay } from 'react-icons/lu';
import useScroll from '../../../../context/useScroll';
import { sanitizeHtml } from '../../../../utils/sanitizeHtml';

interface PreviewProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  content?: string;
  videoUrl?: string;
}

const Preview: React.FC<PreviewProps> = ({ open, onClose, title, content, videoUrl }) => {
  const { setShowScrollToTop } = useScroll() as { setShowScrollToTop: (v: boolean) => void };
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState('00:00');
  const [currentTime, setCurrentTime] = useState('00:00');
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isYouTube = (url?: string) => /(?:youtube\.com|youtu\.be)/i.test(url || '');
  const toYouTubeEmbed = (url?: string) => {
    if (!url) return '';
    try {
      if (url.includes('/embed/')) return url;
      const u = new URL(url);
      if (u.hostname.includes('youtu.be')) {
        const id = u.pathname.slice(1);
        return `https://www.youtube.com/embed/${id}`;
      }
      const id = u.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}` : url;
    } catch {
      return url;
    }
  };
  const isDrive = (url?: string) => /drive\.google\.com/i.test(url || '');
  const toDrivePreview = (url?: string) => {
    if (!url) return '';
    try {
      const u = new URL(url);
      if (u.pathname.endsWith('/preview')) return url;
      const m = u.pathname.match(/\/file\/d\/([^/]+)/);
      if (m && m[1]) return `https://drive.google.com/file/d/${m[1]}/preview`;
      return url;
    } catch {
      return url;
    }
  };
  const isIframeSource = isYouTube(videoUrl) || isDrive(videoUrl);
  const embedSrc = isYouTube(videoUrl)
    ? toYouTubeEmbed(videoUrl)
    : isDrive(videoUrl)
    ? toDrivePreview(videoUrl)
    : videoUrl;

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      setShowScrollToTop(false); // Hide scroll-to-top button when preview is open
      // Pause any other videos on the page
      document.querySelectorAll('video').forEach(video => {
        if (video !== videoRef.current) video.pause();
      });
    } else {
      document.body.style.overflow = '';
      setShowScrollToTop(true); // Show scroll-to-top button when preview is closed
      if (videoRef.current) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
    return () => {
      document.body.style.overflow = '';
      setShowScrollToTop(true); // Ensure scroll-to-top button is shown when component unmounts
    };
  }, [open, setShowScrollToTop]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);   
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration || 1;
      setProgress((current / total) * 100);
      setCurrentTime(formatTime(current));
      setDuration(formatTime(total));
      
      if (controlsTimeout.current !== undefined) window.clearTimeout(controlsTimeout.current);
      controlsTimeout.current = window.setTimeout(() => {
        document.querySelector('.video-controls')?.classList.add('opacity-0');
      }, 3000);
    }
  };
  
  const controlsTimeout = useRef<number | undefined>(undefined);
  
  const showControls = () => {
    const controls = document.querySelector('.video-controls');
    if (controls) {
      controls.classList.remove('opacity-0');
      if (controlsTimeout.current !== undefined) window.clearTimeout(controlsTimeout.current);
      controlsTimeout.current = window.setTimeout(() => {
        controls.classList.add('opacity-0');
      }, 3000);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLElement>) => {
    if (videoRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      videoRef.current.currentTime = pos * videoRef.current.duration;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleFullscreen = () => {
    const element = document.querySelector('.preview-container') as (Element & {
      webkitRequestFullscreen?: () => void;
      msRequestFullscreen?: () => void;
    }) | null;
    const doc = document as Document & {
      webkitExitFullscreen?: () => void;
      msExitFullscreen?: () => void;
    };
    if (!document.fullscreenElement && element) {
      if (element.requestFullscreen) {
        element.requestFullscreen().catch(() => {
          // Handle fullscreen error silently
        });
      } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullscreen();
      } else if (element.msRequestFullscreen) {
        element.msRequestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (doc.exitFullscreen) {
        doc.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        doc.webkitExitFullscreen();
      } else if (doc.msExitFullscreen) {
        doc.msExitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  const handleLoadedData = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleError = () => {
    setIsLoading(false);
    setError('Gagal memuat video. Silakan coba lagi nanti.');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!open) return null;

  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] bg-white/40 backdrop-blur-md flex items-center justify-center p-4 preview-container" 
      style={{ zIndex: 9999 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="relative w-full max-w-4xl bg-black rounded-lg overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gray-900 border-b border-gray-700">
          <h2 className="text-white text-lg font-semibold truncate pr-4">{title || 'Preview Video'}</h2>
          <div className="flex items-center space-x-2 flex-shrink-0">
            <button 
              onClick={onClose}
              className="text-gray-300 hover:text-white p-2 rounded transition-colors"
              aria-label="Close preview"
              title="Close preview"
            >
              <FaTimes size={18} />
            </button>
          </div>
        </div>

        {/* Video Player */
        // Use iframe for YouTube/Drive sources, else native <video>
        }
        <div 
          className="relative pt-[56.25%] bg-black cursor-pointer"
          onMouseMove={showControls}
          onMouseLeave={() => document.querySelector('.video-controls')?.classList.add('opacity-0')}
        >
          {isIframeSource ? (
            <iframe
              src={embedSrc}
              className="absolute top-0 left-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              title={title || 'Video Preview'}
              onLoad={() => { setIsLoading(false); setError(null); }}
            />
          ) : (
            <video
              ref={videoRef}
              src={embedSrc}
              className="absolute top-0 left-0 w-full h-full"
              onClick={handlePlayPause}
              onTimeUpdate={handleTimeUpdate}
              onEnded={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onLoadedData={handleLoadedData}
              onError={handleError}
              controls={false}
              preload="metadata"
            />
          )}
          
          {/* Loading State */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            </div>
          )}
          
          {/* Error State */}
          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-70 text-white p-4 text-center">
              <div className="text-red-500 mb-2">âš ï¸</div>
              <p className="text-sm sm:text-base">{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-4 px-4 py-2 bg-[#587B18] text-white rounded hover:bg-[#1A4602] transition-colors"
              >
                Muat Ulang
              </button>
            </div>
          )}
          
          {/* Play/Pause Overlay - only for native video */}
          {!isIframeSource && !isPlaying && !isLoading && !error && (
            <button 
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50"
              onClick={handlePlayPause}
              aria-label="Putar video"
            >
              <div className="w-16 h-16 rounded-full bg-black bg-opacity-60 flex items-center justify-center hover:bg-opacity-80 transition-all">
                <LuPlay className="text-white text-2xl ml-1" size={24} />
              </div>
            </button>
          )}
          
          {/* Video Controls - only for native video */}
          {!isIframeSource && (
          <div className={`video-controls absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-300 opacity-0 hover:opacity-100`}>
            {/* Progress Bar */}
            <div 
              className="h-1.5 bg-gray-700 rounded-full mb-3 cursor-pointer group"
              onClick={handleSeek}
            >
              <div 
                className="h-full bg-[#587B18] rounded-full relative group-hover:bg-[#587B18] transition-colors"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-white rounded-full -mr-1.5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
            </div>
            
            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={handlePlayPause}
                  className="text-white hover:text-gray-300 transition-colors"
                  aria-label={isPlaying ? 'Jeda' : 'Mainkan'}
                >
                  {isPlaying ? (
                    <FaPause size={16} />
                  ) : (
                    <FaPlay size={16} />
                  )}
                </button>
                
                <div className="text-white text-xs sm:text-sm">
                  {currentTime} / {duration}
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                
                <button 
                  onClick={toggleFullscreen}
                  className="text-white hover:text-gray-300 transition-colors"
                  aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Layar penuh'}
                >
                  {isFullscreen ? <FaCompress size={14} /> : <FaExpand size={14} />}
                </button>
              </div>
            </div>
          </div>
          )}
        </div>



        {/* Content */}
        {content && content !== 'Tidak ada deskripsi tersedia' && (
          <div className="p-4 bg-gray-800 text-white border-t border-gray-700">
            <h3 className="text-lg font-semibold mb-2 text-white">Tentang Materi Ini</h3>
            <div 
              className="prose prose-sm prose-invert max-w-none text-gray-300 text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
            />
          </div>
        )}
      </div>
    </div>
  );

  // Render modal in a portal to avoid z-index issues
  return ReactDOM.createPortal(modalContent, document.body);
};

export default Preview;