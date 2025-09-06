
import React, { useEffect, useState } from 'react';

interface NotificationProps {
  message: string | null;
  onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, onClose }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (message) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        // Allow fade-out animation to complete before calling onClose
        setTimeout(onClose, 500);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  return (
    <div 
      className={`fixed top-5 right-5 transition-all duration-500 ease-in-out ${show ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}`}
    >
      {message && (
        <div className="bg-purple-600 text-white font-bold rounded-lg shadow-lg p-4 max-w-sm border-2 border-purple-400">
          <p>{message}</p>
        </div>
      )}
    </div>
  );
};

export default Notification;
