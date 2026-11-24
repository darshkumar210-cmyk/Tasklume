import {
  Calculator,
  Code2,
  FileText,
  Image as ImageIcon,
  Sparkles,
  Type,
} from 'lucide-react';
import { CategorySlug } from '../types/tasklume';

interface CategoryIconProps {
  category: CategorySlug;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (category) {
    case 'pdf':
      return <FileText className={className} aria-hidden="true" />;
    case 'image':
      return <ImageIcon className={className} aria-hidden="true" />;
    case 'text':
      return <Type className={className} aria-hidden="true" />;
    case 'calculators':
      return <Calculator className={className} aria-hidden="true" />;
    case 'developer':
      return <Code2 className={className} aria-hidden="true" />;
    case 'ai':
      return <Sparkles className={className} aria-hidden="true" />;
  }
}
