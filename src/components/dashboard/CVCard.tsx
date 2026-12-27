import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MoreVertical, Edit, Copy, Trash2, Share2, Eye, Check } from 'lucide-react';
import type { CVData } from '../../types';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ScaledCVPreview } from '../preview/ScaledCVPreview';
import { atsScoreColor, computeAtsScore } from '../../utils/atsScore';
import { buildPlainText } from '../../services/exportService';

interface CVCardProps {
  cv: CVData;
  view?: 'grid' | 'list';
  onEdit: (cv: CVData) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onPreview: (cv: CVData) => void;
}

export function CVCard({ cv, view = 'grid', onEdit, onDuplicate, onDelete, onPreview }: CVCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const score = computeAtsScore(cv).score;
  const scoreColor = atsScoreColor(score);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleShare = async (event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      if (navigator.share) {
        await navigator.share({ title: cv.title, text: buildPlainText(cv) });
      } else {
        await navigator.clipboard.writeText(buildPlainText(cv));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
      setShowMenu(false);
    } catch {
      // User canceled share or clipboard is unavailable
    }
  };

  const menuItems = (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit(cv);
          setShowMenu(false);
        }}
        className="w-full px-4 py-2 text-left text-gray-300 hover:bg-gray-700 flex items-center space-x-2"
      >
        <Edit className="w-4 h-4" />
        <span>Edit</span>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPreview(cv);
          setShowMenu(false);
        }}
        className="w-full px-4 py-2 text-left text-gray-300 hover:bg-gray-700 flex items-center space-x-2"
      >
        <Eye className="w-4 h-4" />
        <span>Preview & Export</span>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDuplicate(cv.id);
          setShowMenu(false);
        }}
        className="w-full px-4 py-2 text-left text-gray-300 hover:bg-gray-700 flex items-center space-x-2"
      >
        <Copy className="w-4 h-4" />
        <span>Duplicate</span>
      </button>
      <button
        type="button"
        onClick={handleShare}
        className="w-full px-4 py-2 text-left text-gray-300 hover:bg-gray-700 flex items-center space-x-2"
      >
        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Share2 className="w-4 h-4" />}
        <span>{copied ? 'Copied text' : 'Share'}</span>
      </button>
      <hr className="border-gray-700 my-1" />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (confirm('Are you sure you want to delete this resume?')) {
            onDelete(cv.id);
          }
          setShowMenu(false);
        }}
        className="w-full px-4 py-2 text-left text-red-400 hover:bg-gray-700 flex items-center space-x-2"
      >
        <Trash2 className="w-4 h-4" />
        <span>Delete</span>
      </button>
    </>
  );

  if (view === 'list') {
    return (
      <Card className="relative group cursor-pointer !p-4" hover>
        <div onClick={() => onEdit(cv)} className="flex items-center gap-4">
          <div className="w-28 sm:w-36 flex-shrink-0">
            <ScaledCVPreview cv={cv} clip />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-100 truncate">{cv.title}</h3>
            <p className="text-sm text-gray-400 capitalize mt-0.5">{cv.templateId} template</p>
            <p className="text-xs text-gray-500 mt-1">Updated {formatDate(cv.updatedAt)}</p>
            <span
              className="inline-flex items-center gap-1.5 mt-3 text-xs font-medium px-2.5 py-1 rounded-full"
              style={{ backgroundColor: `${scoreColor}1A`, color: scoreColor }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: scoreColor }} />
              Strength {score}/100
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 pr-1" onClick={(e) => e.stopPropagation()}>
            <Button variant="secondary" size="sm" onClick={() => onEdit(cv)}>
              <Edit className="w-4 h-4 mr-1.5" />
              Edit
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onPreview(cv)}>
              <Eye className="w-4 h-4" />
            </Button>
          </div>
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="sm" onClick={() => setShowMenu(!showMenu)} className="p-2">
              <MoreVertical className="w-4 h-4" />
            </Button>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-lg py-1 z-20"
              >
                {menuItems}
              </motion.div>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="relative group cursor-pointer !p-4 overflow-hidden" hover>
      <div onClick={() => onEdit(cv)} className="space-y-3">
        {/* Real CV preview thumbnail, flush with the card top */}
        <div className="relative -mx-4 -mt-4 mb-3 border-b border-gray-700">
          <ScaledCVPreview cv={cv} clip />
          <span
            className="absolute bottom-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-900/90"
            style={{ color: scoreColor }}
          >
            Score {score}
          </span>
        </div>

        <div className="space-y-1 px-0.5 pb-1">
          <h3 className="text-base font-semibold text-gray-100 truncate">{cv.title}</h3>
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Updated {formatDate(cv.updatedAt)}</span>
            <span className="capitalize">{cv.templateId}</span>
          </div>
        </div>
      </div>

      {/* Action menu */}
      <div
        className="absolute top-6 right-6 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-2 bg-gray-800 border border-gray-700"
          >
            <MoreVertical className="w-4 h-4" />
          </Button>

          {showMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-lg py-1 z-20"
            >
              {menuItems}
            </motion.div>
          )}
        </div>
      </div>
    </Card>
  );
}
