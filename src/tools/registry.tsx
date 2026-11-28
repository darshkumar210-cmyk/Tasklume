import React, { Suspense, lazy } from 'react';
import { Loader2 } from 'lucide-react';
import type { AiToolSlug } from './ai/AiAssistantTool';

const PdfMergerTool = lazy(() => import('./pdf/PdfMergerTool'));
const PdfSplitterTool = lazy(() => import('./pdf/PdfSplitterTool'));
const PdfCompressorTool = lazy(() => import('./pdf/PdfCompressorTool'));
const PdfPageExtractorTool = lazy(() => import('./pdf/PdfPageExtractorTool'));
const PdfPageOrganizerTool = lazy(() => import('./pdf/PdfPageOrganizerTool'));
const PdfToImagesTool = lazy(() => import('./pdf/PdfToImagesTool'));

const ImageCompressorTool = lazy(() => import('./image/ImageCompressorTool'));
const ImageResizerTool = lazy(() => import('./image/ImageResizerTool'));
const ImageFormatConverterTool = lazy(() => import('./image/ImageFormatConverterTool'));
const ImageCropperTool = lazy(() => import('./image/ImageCropperTool'));
const ImageColorPickerTool = lazy(() => import('./image/ImageColorPickerTool'));
const ImageToBase64Tool = lazy(() => import('./image/ImageToBase64Tool'));

const WordCounterTool = lazy(() => import('./text/WordCounterTool'));
const CharacterCounterTool = lazy(() => import('./text/CharacterCounterTool'));
const CaseConverterTool = lazy(() => import('./text/CaseConverterTool'));
const DuplicateLineRemoverTool = lazy(() => import('./text/DuplicateLineRemoverTool'));
const TextCleanerTool = lazy(() => import('./text/TextCleanerTool'));
const LoremIpsumGeneratorTool = lazy(() => import('./text/LoremIpsumGeneratorTool'));

const PercentageCalculatorTool = lazy(() => import('./calculators/PercentageCalculatorTool'));
const DateDifferenceCalculatorTool = lazy(() => import('./calculators/DateDifferenceCalculatorTool'));
const AgeCalculatorTool = lazy(() => import('./calculators/AgeCalculatorTool'));
const TimeDurationCalculatorTool = lazy(() => import('./calculators/TimeDurationCalculatorTool'));
const AverageCalculatorTool = lazy(() => import('./calculators/AverageCalculatorTool'));
const UnitConverterTool = lazy(() => import('./calculators/UnitConverterTool'));

const JsonFormatterTool = lazy(() => import('./developer/JsonFormatterTool'));
const JsonValidatorTool = lazy(() => import('./developer/JsonValidatorTool'));
const JsonToCsvTool = lazy(() => import('./developer/JsonToCsvTool'));
const Base64Tool = lazy(() => import('./developer/Base64Tool'));
const UrlEncoderTool = lazy(() => import('./developer/UrlEncoderTool'));
const HtmlEntityTool = lazy(() => import('./developer/HtmlEntityTool'));

const AiAssistantTool = lazy(() => import('./ai/AiAssistantTool'));

function ToolLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-4 animate-pulse"
    >
      <div className="h-14 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/40" />
      <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-8">
        <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Loading tool workspace...</span>
        </div>
      </div>
    </div>
  );
}

interface ToolRendererProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function ToolRenderer({ slug, onNavigate }: ToolRendererProps) {
  let content: React.ReactNode = null;

  switch (slug) {
    case 'pdf-merger':
      content = <PdfMergerTool />;
      break;
    case 'pdf-splitter':
      content = <PdfSplitterTool />;
      break;
    case 'pdf-compressor':
      content = <PdfCompressorTool />;
      break;
    case 'pdf-page-extractor':
      content = <PdfPageExtractorTool />;
      break;
    case 'pdf-page-organizer':
      content = <PdfPageOrganizerTool />;
      break;
    case 'pdf-to-images':
      content = <PdfToImagesTool />;
      break;
    case 'image-compressor':
      content = <ImageCompressorTool />;
      break;
    case 'image-resizer':
      content = <ImageResizerTool />;
      break;
    case 'image-format-converter':
      content = <ImageFormatConverterTool />;
      break;
    case 'image-cropper':
      content = <ImageCropperTool />;
      break;
    case 'image-color-picker':
      content = <ImageColorPickerTool />;
      break;
    case 'image-to-base64':
      content = <ImageToBase64Tool />;
      break;
    case 'word-counter':
      content = <WordCounterTool />;
      break;
    case 'character-counter':
      content = <CharacterCounterTool />;
      break;
    case 'case-converter':
      content = <CaseConverterTool />;
      break;
    case 'duplicate-line-remover':
      content = <DuplicateLineRemoverTool />;
      break;
    case 'text-cleaner':
      content = <TextCleanerTool />;
      break;
    case 'lorem-ipsum-generator':
      content = <LoremIpsumGeneratorTool />;
      break;
    case 'percentage-calculator':
      content = <PercentageCalculatorTool />;
      break;
    case 'date-difference-calculator':
      content = <DateDifferenceCalculatorTool />;
      break;
    case 'age-calculator':
      content = <AgeCalculatorTool />;
      break;
    case 'time-duration-calculator':
      content = <TimeDurationCalculatorTool />;
      break;
    case 'average-calculator':
      content = <AverageCalculatorTool />;
      break;
    case 'unit-converter':
      content = <UnitConverterTool />;
      break;
    case 'json-formatter':
      content = <JsonFormatterTool />;
      break;
    case 'json-validator':
      content = <JsonValidatorTool />;
      break;
    case 'json-to-csv':
      content = <JsonToCsvTool />;
      break;
    case 'base64-encoder-decoder':
      content = <Base64Tool />;
      break;
    case 'url-encoder-decoder':
      content = <UrlEncoderTool />;
      break;
    case 'html-entity-encoder-decoder':
      content = <HtmlEntityTool />;
      break;
    case 'ai-summarizer':
    case 'ai-writing-improver':
    case 'ai-email-rewriter':
    case 'ai-paragraph-simplifier':
    case 'ai-task-discoverer':
      content = <AiAssistantTool slug={slug as AiToolSlug} onNavigate={onNavigate} />;
      break;
    default:
      return null;
  }

  return <Suspense fallback={<ToolLoadingSkeleton />}>{content}</Suspense>;
}
