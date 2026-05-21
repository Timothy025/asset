import React, { useState, useEffect, useCallback, useRef } from "react";
import styled from "styled-components";
import { Card, Empty, Flex, Typography, Descriptions, Button, Popconfirm } from "antd";
import dayjs from "dayjs";
import {
  DownloadOutlined,
  MinusOutlined,
  PlusOutlined,
  ReloadOutlined,
  FileImageOutlined,
  FileOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FileTextOutlined,
  PlayCircleOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  InfoOutlined,
  CalendarOutlined,
  PushpinOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

// Types
export interface Attachment {
  id: string;
  url: string;
  fileName?: string;
  name?: string;
  fileType?: string;
  fileSize?: number;
  source?: string;
  workpackId?: number;
  subTaskId?: number;
  workpackTitle?: string;
  workGroupId?: string;
  workpackStatus?: string;
  createdAt?: string;
  activityMessage?: string;
  updatedBy?: string;
  checklistTitle?: string;
  uploadDate?: string;
  isPinned?: boolean;
}

export interface AttachmentGalleryProps {
  attachments?: Attachment[];
  title?: string;
  showDetails?: boolean;
  emptyMessage?: string;
  className?: string;
  viewMode?: 'gallery' | 'list';
  onDelete?: (fileUrl: string) => void;
  onWorkPackClick?: (workPackId: number) => void;
  onPin?: (attachmentId: string, isPinned: boolean) => void;
  simpleMode?: boolean;
  workpackId?: number;
  subTaskId?: number;
  wrap?: boolean;
  appendItem?: React.ReactNode;
}

// File type detection utilities
const getFileTypeFromUrl = (url: string): string => {
  const extension = url?.split('.').pop()?.toLowerCase() || '';
  return extension;
};

const detectFileType = (attachment: Attachment): 'image' | 'video' | 'pdf' | 'document' | 'audio' | 'other' => {
  const extension = getFileTypeFromUrl(attachment.url);
  const fileType = attachment.fileType?.toLowerCase() || '';

  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tiff', 'ico'].includes(extension) ||
    fileType.includes('image')) {
    return 'image';
  }

  if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv', 'm4v', '3gp', 'temp'].includes(extension) ||
    fileType.includes('video')) {
    return 'video';
  }

  if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'wma'].includes(extension) ||
    fileType.includes('audio')) {
    return 'audio';
  }

  if (extension === 'pdf' || fileType.includes('pdf')) {
    return 'pdf';
  }

  if (['doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'ppt', 'pptx', 'csv'].includes(extension) ||
    fileType.includes('document') || fileType.includes('text') ||
    fileType.includes('word') || fileType.includes('excel') || fileType.includes('powerpoint')) {
    return 'document';
  }

  return 'other';
};

const getFileIcon = (attachment: Attachment, size: 'small' | 'medium' | 'large' | 'xlarge' = 'large') => {
  const type = detectFileType(attachment);
  const extension = getFileTypeFromUrl(attachment.url);

  switch (type) {
    case 'image':
      return (
        <StyledIcon $size={size} $variant="file" className="file-image">
          <FileImageOutlined />
        </StyledIcon>
      );
    case 'video':
      return (
        <StyledIcon $size={size} $variant="file" className="file-video">
          <FileOutlined />
        </StyledIcon>
      );
    case 'pdf':
      return (
        <StyledIcon $size={size} $variant="file" className="file-pdf">
          <FilePdfOutlined />
        </StyledIcon>
      );
    case 'audio':
      return (
        <StyledIcon $size={size} $variant="file" className="file-audio">
          <PlayCircleOutlined />
        </StyledIcon>
      );
    case 'document':
      if (['doc', 'docx'].includes(extension)) {
        return (
          <StyledIcon $size={size} $variant="file" className="file-word">
            <FileWordOutlined />
          </StyledIcon>
        );
      }
      if (['xls', 'xlsx', 'csv'].includes(extension)) {
        return (
          <StyledIcon $size={size} $variant="file" className="file-excel">
            <FileExcelOutlined />
          </StyledIcon>
        );
      }
      if (['ppt', 'pptx'].includes(extension)) {
        return (
          <StyledIcon $size={size} $variant="file" className="file-powerpoint">
            <FilePptOutlined />
          </StyledIcon>
        );
      }
      return (
        <StyledIcon $size={size} $variant="file" className="file-text">
          <FileTextOutlined />
        </StyledIcon>
      );
    default:
      return (
        <StyledIcon $size={size} $variant="file" className="file-default">
          <FileOutlined />
        </StyledIcon>
      );
  }
};

// Styled Components
const AttachmentGalleryScroll = styled.div<{ $wrap?: boolean }>`
  display: flex;
  gap: 0.625rem;
  padding: 0.5rem 0;
  ${props => props.$wrap ? `
    flex-wrap: wrap;
    overflow: visible;
  ` : `
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: #d9d9d9 transparent;
    &::-webkit-scrollbar {
      height: 0.375rem;
    }
    &::-webkit-scrollbar-track {
      background: transparent;
    }
    &::-webkit-scrollbar-thumb {
      background-color: #d9d9d9;
      border-radius: 0.1875rem;
    }
  `}
`;

const PinButton = styled.button<{ $isPinned: boolean }>`
  position: absolute;
  top: 0.25rem;
  left: 0.25rem;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  border: none;
  background: ${props => props.$isPinned ? 'rgba(34, 197, 94, 0.9)' : 'rgba(0, 0, 0, 0.6)'};
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.625rem;
  z-index: 20;
  transition: all 0.2s ease;
  opacity: 0;
  pointer-events: none;
  &:hover {
    background: ${props => props.$isPinned ? 'rgba(34, 197, 94, 1)' : 'rgba(0, 0, 0, 0.8)'};
    transform: scale(1.1);
  }
`;

const AttachmentThumbnail = styled.div<{ $fileType: string; $simpleMode?: boolean }>`
  cursor: pointer;
  flex-shrink: 0;
  width: ${props => props.$simpleMode ? '5rem' : '6.25rem'};
  height: ${props => props.$simpleMode ? '5rem' : '6.25rem'};
  border-radius: 0.25rem;
  overflow: hidden;
  border: 0.125rem solid transparent;
  transition: border-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background: ${props => props.$fileType === 'image' ? 'transparent' : '#fafafa'};
  &:hover {
    border-color: #E23151;
    ${PinButton} {
      opacity: 1;
      pointer-events: auto;
    }
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
  }
  .file-icon-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${props => props.$simpleMode ? '0.25rem' : '0.5rem'};
    padding: ${props => props.$simpleMode ? '0.5rem' : '1rem'};
    text-align: center;
    pointer-events: none;
  }
  .file-name {
    font-size: ${props => props.$simpleMode ? '0.5rem' : '0.625rem'};
    color: #666;
    word-break: break-word;
    line-height: 1.2;
    max-width: ${props => props.$simpleMode ? '3.75rem' : '5rem'};
  }
  .play-overlay {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(0, 0, 0, 0.7);
    border-radius: 50%;
    width: ${props => props.$simpleMode ? '1.875rem' : '2.5rem'};
    height: ${props => props.$simpleMode ? '1.875rem' : '2.5rem'};
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: ${props => props.$simpleMode ? '0.75rem' : '1rem'};
    pointer-events: none;
  }
`;

const DeleteButton = styled.button`
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  border: none;
  background: rgba(255, 0, 0, 0.8);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.625rem;
  z-index: 20;
  transition: all 0.2s ease;
  opacity: 1;
  pointer-events: auto;
  &:hover {
    background: rgba(255, 0, 0, 1);
    transform: scale(1.1);
  }
`;

const EmptyAttachmentCard = styled(Card)`
  min-height: 12.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
  border: 0.125rem dashed #d9d9d9;
  .ant-empty {
    margin: 0;
  }
`;

const SimpleEmptyContainer = styled.div`
  min-height: 6.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
  border: 0.125rem dashed #d9d9d9;
  border-radius: 0.5rem;
  color: #999;
`;

const GlassOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(0.3125rem);
  -webkit-backdrop-filter: blur(0.3125rem);
  z-index: 9998;
  cursor: pointer;
`;

const UnifiedModal = styled.div<{ $simpleMode: boolean }>`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: ${props => props.$simpleMode ? '90vw' : '85vw'};
  height: 90vh;
  max-width: ${props => props.$simpleMode ? '75rem' : '87.5rem'};
  max-height: ${props => props.$simpleMode ? '50rem' : '62.5rem'};
  background: ${props => props.$simpleMode ? '#000' : '#fff'};
  border-radius: 0.75rem;
  box-shadow: 0 1.5625rem 3.125rem rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const MainContent = styled.div<{ $showDetails: boolean; $simpleMode: boolean }>`
  display: flex;
  flex: 1;
  height: ${props => props.$simpleMode ? '100%' : 'calc(100% - 6.25rem)'};
  ${props => (props.$simpleMode || !props.$showDetails) && `
    .image-section {
      width: 100% !important;
    }
    .details-section {
      display: none;
    }
  `}
`;

const ImageSection = styled.div<{
  $zoomLevel?: number;
  $isDragging?: boolean;
  $fileType?: string;
  $showDetails?: boolean;
  $simpleMode?: boolean;
}>`
  width: ${props => (!props.$simpleMode && props.$showDetails) ? '60%' : '100%'};
  height: 100%;
  background: ${props => props.$fileType === 'image' ? '#000' : '#f5f5f5'};
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  user-select: none;
  cursor: ${props =>
    props.$fileType === 'image' && props.$zoomLevel && props.$zoomLevel > 1
      ? (props.$isDragging ? 'grabbing' : 'grab')
      : 'default'
  };
  transition: width 0.3s ease;
  img {
    max-width: ${props => props.$zoomLevel === 1 ? '100%' : 'none'};
    max-height: ${props => props.$zoomLevel === 1 ? '100%' : 'none'};
    width: ${props => props.$zoomLevel === 1 ? 'auto' : 'auto'};
    height: ${props => props.$zoomLevel === 1 ? 'auto' : 'auto'};
    object-fit: ${props => props.$zoomLevel === 1 ? 'contain' : 'none'};
    pointer-events: none;
    transition: none;
  }
`;

const DetailsSection = styled.div<{ $isVisible: boolean }>`
  width: ${props => props.$isVisible ? '40%' : '0'};
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-left: ${props => props.$isVisible ? '0.0625rem solid #efefef' : 'none'};
  overflow: hidden;
  transition: width 0.3s ease;
`;

const DetailsHeader = styled.div`
  padding: 1.25rem;
  border-bottom: 0.0625rem solid #efefef;
  background: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const DetailsContent = styled.div`
  flex: 1;
  padding: 1.25rem;
  overflow-y: auto;
  background: #fff;
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

const BottomThumbnailSection = styled.div`
  height: 5rem;
  background: #fafafa;
  border-top: 0.0625rem solid #efefef;
  padding: 0.75rem 1.25rem;
  display: flex;
  flex-direction: column;
`;

const ThumbnailList = styled.div`
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  padding: 0;
  flex: 1;
  scroll-behavior: smooth;
  &::-webkit-scrollbar {
    height: 0.25rem;
  }
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 0.125rem;
  }
  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 0.125rem;
    &:hover {
      background: #a8a8a8;
    }
  }
`;

const ThumbnailItem = styled.div<{ isActive: boolean }>`
  flex-shrink: 0;
  width: 3.125rem;
  height: 3.125rem;
  border-radius: 0.375rem;
  overflow: hidden;
  cursor: pointer;
  border: 0.125rem solid ${props => props.isActive ? '#E23151' : 'transparent'};
  transition: all 0.2s ease;
  &:hover {
    border-color: ${props => props.isActive ? '#E23151' : '#c1c1c1'};
    transform: scale(1.05);
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const NavigationButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.125rem;
  z-index: 10001;
  transition: all 0.2s ease;
  &:hover:not(:disabled) {
    background: rgba(0, 0, 0, 0.7);
    transform: translateY(-50%) scale(1.1);
  }
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
  &.prev {
    left: 0.9375rem;
  }
  &.next {
    right: 0.9375rem;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 0.9375rem;
  right: 0.9375rem;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  z-index: 10002;
  transition: all 0.2s ease;
  &:hover {
    background: rgba(0, 0, 0, 0.7);
    transform: scale(1.1);
  }
`;

const ImageCounter = styled.div`
  position: absolute;
  top: 0.9375rem;
  left: 0.9375rem;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  padding: 0.375rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  z-index: 10001;
`;

const ZoomControls = styled.div`
  position: absolute;
  bottom: 0.9375rem;
  left: 0.9375rem;
  display: flex;
  gap: 0.5rem;
  z-index: 10001;
  button {
    background: rgba(0, 0, 0, 0.7);
    border: none;
    color: white;
    padding: 0.5rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.875rem;
    font-weight: 500;
    transition: all 0.2s ease;
    backdrop-filter: blur(0.625rem);
    -webkit-backdrop-filter: blur(0.625rem);
    width: 2.25rem;
    height: 2.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    &:hover {
      background: rgba(0, 0, 0, 0.9);
      transform: translateY(-0.0625rem);
    }
    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }
  }
`;

const DetailsToggleButton = styled.button`
  background: rgba(0, 0, 0, 0.7);
  border: none;
  color: white;
  padding: 0.5rem;
  border-radius: 0.375rem;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  backdrop-filter: blur(0.625rem);
  -webkit-backdrop-filter: blur(0.625rem);
  width: 2.25rem;
  height: 2.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  &:hover {
    background: rgba(0, 0, 0, 0.9);
    transform: translateY(-0.0625rem);
  }
`;

const ZoomInfo = styled.div`
  position: absolute;
  bottom: 0.9375rem;
  right: 0.9375rem;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 0.375rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  z-index: 10001;
  backdrop-filter: blur(0.625rem);
  -webkit-backdrop-filter: blur(0.625rem);
`;

const DetailsTitle = styled(Typography.Title)`
  margin-bottom: 1.5rem !important;
  color: #E23151 !important;
  position: relative;
  font-weight: 600 !important;
  &::after {
    content: '';
    position: absolute;
    bottom: -0.75rem;
    left: 0;
    width: 3.75rem;
    height: 0.1875rem;
    background: linear-gradient(90deg, #E23151, rgba(226, 49, 81, 0.3));
    border-radius: 0.125rem;
  }
`;

const StyledDescriptions = styled(Descriptions)`
  margin-top: 0.5rem;
  .ant-descriptions-view {
    table-layout: fixed !important;
    width: 100% !important;
  }
  .ant-descriptions-row {
    display: block !important;
    width: 100% !important;
  }
  .ant-descriptions-item {
    display: flex !important;
    align-items: flex-start !important;
    width: 100% !important;
    padding-bottom: 1rem !important;
    margin-bottom: 0 !important;
    &:not(:last-child) {
      border-bottom: 0.0625rem solid rgba(0, 0, 0, 0.06);
      margin-bottom: 1rem !important;
    }
  }
  .ant-descriptions-item-label {
    font-weight: 600 !important;
    color: #374151 !important;
    font-size: 0.875rem !important;
    min-width: 8.125rem !important;
    width: 8.125rem !important;
    flex-shrink: 0 !important;
    vertical-align: top !important;
    line-height: 1.5 !important;
    display: flex !important;
    align-items: flex-start !important;
    justify-content: space-between !important;
    padding-right: 1rem !important;
    &::after {
      content: ':' !important;
      color: #374151 !important;
      font-weight: 600 !important;
    }
  }
  .ant-descriptions-item-content {
    color: #6B7280 !important;
    font-size: 0.875rem !important;
    line-height: 1.5 !important;
    flex: 1 !important;
    word-wrap: break-word !important;
    overflow-wrap: break-word !important;
  }
`;

const DetailText = styled(Typography.Text)`
  word-break: break-word;
  color: #6B7280 !important;
  line-height: 1.5 !important;
`;

const StyledButton = styled(Button)`
  color: #fff !important;
  height: 2.25rem !important;
  width: 2.25rem !important;
  min-width: 2.25rem !important;
  min-height: 2.25rem !important;
  border: none !important;
  padding: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  background: rgba(0, 0, 0, 0.7) !important;
  border-radius: 0.375rem !important;
  &:hover {
    background: rgba(0, 0, 0, 0.9) !important;
    transform: translateY(-0.0625rem) !important;
  }
  &:disabled {
    opacity: 0.5 !important;
    transform: none !important;
    cursor: not-allowed !important;
  }
  .ant-btn-icon {
    margin: 0 !important;
  }
`;

const StyledIcon = styled.span<{
  $size?: 'small' | 'medium' | 'large' | 'xlarge';
  $color?: string;
  $hoverColor?: string;
  $variant?: 'default' | 'file' | 'control' | 'overlay';
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
  line-height: 1;
  .anticon {
    display: block !important;
    line-height: 1 !important;
  }
  ${({ $size }) => {
    switch ($size) {
      case 'small':
        return `
          font-size: 0.875rem !important;
          width: 0.875rem;
          height: 0.875rem;
          .anticon { font-size: 0.875rem !important; }
        `;
      case 'medium':
        return `
          font-size: 1rem !important;
          width: 1rem;
          height: 1rem;
          .anticon { font-size: 1rem !important; }
        `;
      case 'large':
        return `
          font-size: 1.5rem !important;
          width: 1.5rem;
          height: 1.5rem;
          .anticon { font-size: 1.5rem !important; }
        `;
      case 'xlarge':
        return `
          font-size: 2rem !important;
          width: 2rem;
          height: 2rem;
          .anticon { font-size: 2rem !important; }
        `;
      default:
        return `
          font-size: 1rem !important;
          width: 1rem;
          height: 1rem;
          .anticon { font-size: 1rem !important; }
        `;
    }
  }}
  ${({ $variant, $color }) => {
    if ($color) return `color: ${$color} !important;`;
    switch ($variant) {
      case 'file':
        return `color: #666 !important;`;
      case 'control':
        return `color: white !important;`;
      case 'overlay':
        return `color: white !important;`;
      default:
        return `color: inherit;`;
    }
  }}
  ${({ $hoverColor, $variant }) => {
    if ($hoverColor) {
      return `&:hover { color: ${$hoverColor} !important; }`;
    }
    if ($variant === 'file') {
      return `&:hover { color: #E23151 !important; }`;
    }
    return '';
  }}
  &.file-image { color: #52c41a !important; }
  &.file-video { color: #1890ff !important; }
  &.file-pdf { color: #ff4d4f !important; }
  &.file-audio { color: #722ed1 !important; }
  &.file-word { color: #1890ff !important; }
  &.file-excel { color: #52c41a !important; }
  &.file-powerpoint { color: #fa8c16 !important; }
  &.file-text { color: #666 !important; }
  &.file-default { color: #666 !important; }
`;

const MediaViewer = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  video {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  audio {
    width: 80%;
  }
  iframe {
    width: 100%;
    height: 100%;
    border: none;
  }
  .unsupported-file {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    color: white;
    text-align: center;
    .file-icon {
      font-size: 4rem;
      opacity: 0.7;
    }
    .file-info {
      h3 {
        color: white;
        margin: 0 0 0.5rem 0;
      }
      p {
        color: rgba(255, 255, 255, 0.7);
        margin: 0;
      }
    }
  }
`;

const DateDisplay = styled.div`
  font-size: 12px;
  color: #666;
  margin-right: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ChecklistTitleDisplay = styled.div`
  font-size: 12px;
  color: #666;
  margin-right: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const PinIndicator = styled.div`
  position: absolute;
  top: 0.25rem;
  left: 0.25rem;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  background: #E23151;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.625rem;
  z-index: 10;
  opacity: 1;
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.2);
`;

const AttachmentGallery: React.FC<AttachmentGalleryProps> = ({
  attachments = [],
  title = "Attachment Gallery",
  emptyMessage = "No attachments available",
  className,
  onDelete,
  onPin,
  simpleMode = false,
  wrap = false,
  appendItem,
}) => {
  const validAttachments = attachments.filter(attachment =>
    attachment &&
    attachment.url &&
    attachment.url.trim() !== '' &&
    attachment.url !== 'null' &&
    attachment.url !== 'undefined'
  );

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [dragState, setDragState] = useState({ isDragging: false, startX: 0, startY: 0, translateX: 0, translateY: 0 });
  const [showDetailsPanel, setShowDetailsPanel] = useState(false);
  const thumbnailListRef = useRef<HTMLDivElement>(null);
  const currentAttachment = validAttachments[lightboxIndex];
  const currentFileType = currentAttachment ? detectFileType(currentAttachment) : 'other';

  const scrollToActiveThumbnail = useCallback((index: number) => {
    if (!thumbnailListRef.current) return;
    const thumbnailList = thumbnailListRef.current;
    const thumbnailItems = thumbnailList.querySelectorAll('[data-thumbnail-index]');
    const activeThumbnail = thumbnailItems[index] as HTMLElement;
    if (!activeThumbnail) return;
    const containerRect = thumbnailList.getBoundingClientRect();
    const thumbnailRect = activeThumbnail.getBoundingClientRect();
    const isFullyVisible =
      thumbnailRect.left >= containerRect.left &&
      thumbnailRect.right <= containerRect.right;
    if (!isFullyVisible) {
      const scrollLeft = activeThumbnail.offsetLeft - (thumbnailList.offsetWidth / 2) + (activeThumbnail.offsetWidth / 2);
      thumbnailList.scrollTo({
        left: Math.max(0, scrollLeft),
        behavior: 'smooth'
      });
    }
  }, []);

  const handleImageChange = useCallback((newIndex: number) => {
    setLightboxIndex(newIndex);
    setZoomLevel(1);
    setDragState({ isDragging: false, startX: 0, startY: 0, translateX: 0, translateY: 0 });
    if (!simpleMode && validAttachments.length > 1) {
      scrollToActiveThumbnail(newIndex);
    }
  }, [simpleMode, validAttachments.length, scrollToActiveThumbnail]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!lightboxOpen) return;
    switch (e.key) {
      case 'Escape':
        setLightboxOpen(false);
        setShowDetailsPanel(false);
        break;
      case 'ArrowLeft':
        if (lightboxIndex > 0) {
          handleImageChange(lightboxIndex - 1);
        }
        break;
      case 'ArrowRight':
        if (lightboxIndex < validAttachments.length - 1) {
          handleImageChange(lightboxIndex + 1);
        }
        break;
      default:
        break;
    }
  }, [lightboxOpen, lightboxIndex, validAttachments.length, handleImageChange]);

  useEffect(() => {
    if (lightboxOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [lightboxOpen, handleKeyDown]);

  const handlePreviewAttachment = (index: number) => {
    setLightboxIndex(index);
    setZoomLevel(1);
    setDragState({ isDragging: false, startX: 0, startY: 0, translateX: 0, translateY: 0 });
    setLightboxOpen(true);
    if (!simpleMode && validAttachments.length > 1) {
      requestAnimationFrame(() => {
        scrollToActiveThumbnail(index);
      });
    }
  };

  const handleZoomIn = () => {
    if (currentFileType === 'image') {
      setZoomLevel(prev => Math.min(prev + 0.25, simpleMode ? 3 : 5));
    }
  };

  const handleZoomOut = () => {
    if (currentFileType === 'image') {
      setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
    }
  };

  const handleZoomReset = () => {
    if (currentFileType === 'image') {
      setZoomLevel(1);
      setDragState(prev => ({ ...prev, translateX: 0, translateY: 0 }));
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setLightboxOpen(false);
      setShowDetailsPanel(false);
    }
  };

  const handleDownload = async () => {
    const attachment = attachments?.[lightboxIndex];
    if (!attachment || !attachment.url) {
      console.error("No attachment found to download.");
      return;
    }
    try {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', attachment.url, true);
      xhr.responseType = 'blob';
      xhr.onload = () => {
        if (xhr.status === 200) {
          const blob = xhr.response;
          const blobUrl = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = blobUrl;
          const fileName = attachment?.url?.split('/').pop()?.split('?')[0];
          link.download = fileName || getDisplayName(attachment);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(blobUrl);
        } else if (xhr.status === 0 || xhr.status === 200) {
          window.open(attachment.url, '_blank');
        } else {
          throw new Error(`HTTP error! Status: ${xhr.status}`);
        }
      };
      xhr.onerror = () => {
        window.open(attachment.url, '_blank');
        console.error("Download failed.");
      };
      xhr.send();
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (currentFileType === 'image') {
      e.preventDefault();
      if (e.deltaY > 0) {
        handleZoomOut();
      } else {
        handleZoomIn();
      }
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (currentFileType === 'image' && zoomLevel > 1) {
      setDragState({
        isDragging: true,
        startX: e.clientX - dragState.translateX,
        startY: e.clientY - dragState.translateY,
        translateX: dragState.translateX,
        translateY: dragState.translateY
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (currentFileType === 'image' && dragState.isDragging && zoomLevel > 1) {
      setDragState(prev => ({
        ...prev,
        translateX: e.clientX - prev.startX,
        translateY: e.clientY - prev.startY
      }));
    }
  };

  const handleMouseUp = () => {
    setDragState(prev => ({ ...prev, isDragging: false }));
  };

  const getDisplayName = (attachment: Attachment) => {
    return attachment.fileName || attachment.name || "Attachment";
  };

  const formatFileSize = (size?: number) => {
    if (!size) return 'N/A';
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;
    if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    return `${(size / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const formatDate = (date?: string) => {
    if (!date) return 'N/A';
    return dayjs(date).format('D MMM YYYY HH:mm');
  };

  const handleDelete = (e: React.MouseEvent, attachment: Attachment, _index: number) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(attachment.url);
    }
  };

  const handlePin = async (e: React.MouseEvent, attachment: Attachment) => {
    e.stopPropagation();
    try {
      if (onPin) {
        onPin(attachment.id, !attachment.isPinned);
      }
    } catch (error) {
      console.error('Failed to toggle pin:', error);
    }
  };

  const renderThumbnail = (attachment: Attachment, index: number) => {
    const fileType = detectFileType(attachment);
    const displayName = getDisplayName(attachment);
    return (
      <AttachmentThumbnail
        key={attachment.id || index}
        onClick={() => handlePreviewAttachment(index)}
        $fileType={fileType}
        $simpleMode={simpleMode}
      >
        {fileType === 'image' ? (
          <img
            src={attachment.url}
            alt={displayName}
          />
        ) : fileType === 'video' ? (
          <>
            <video style={{ width: '100%', height: '100%', objectFit: 'cover' }}>
              <source src={attachment.url} />
            </video>
            <div className="play-overlay">
              <StyledIcon $variant="overlay" $size={simpleMode ? "small" : "medium"}>
                <PlayCircleOutlined />
              </StyledIcon>
            </div>
          </>
        ) : (
          <div className="file-icon-container">
            {getFileIcon(attachment, simpleMode ? 'medium' : 'large')}
            <div className="file-name">{displayName}</div>
          </div>
        )}
        {!simpleMode && (
          <PinButton
            $isPinned={attachment.isPinned || false}
            onClick={(e) => handlePin(e, attachment)}
            title={attachment.isPinned ? "Unpin attachment" : "Pin attachment"}
          >
            <PushpinOutlined />
          </PinButton>
        )}
        {!simpleMode && attachment.isPinned && (
          <PinIndicator title="Pinned attachment">
            <PushpinOutlined />
          </PinIndicator>
        )}
        {onDelete && (
          <Popconfirm
            title="Delete Attachment"
            description={`Are you sure you want to delete this attachment?`}
            onConfirm={(e) => {
              e?.stopPropagation();
              handleDelete(e as any, attachment, index);
            }}
            onCancel={(e) => e?.stopPropagation()}
            okText="Yes"
            cancelText="No"
            placement="top"
          >
            <DeleteButton
              onClick={(e) => e.stopPropagation()}
              title="Delete attachment"
            >
              <DeleteOutlined />
            </DeleteButton>
          </Popconfirm>
        )}
      </AttachmentThumbnail>
    );
  };

  const renderMediaViewer = (attachment: Attachment) => {
    const fileType = detectFileType(attachment);
    const displayName = getDisplayName(attachment);
    switch (fileType) {
      case 'image':
        return (
          <img
            src={attachment.url}
            alt={displayName}
            style={{
              transform: `translate(${dragState.translateX}px, ${dragState.translateY}px) scale(${zoomLevel})`,
              transition: dragState.isDragging ? 'none' : 'transform 0.2s ease-out',
              transformOrigin: 'center center'
            }}
          />
        );
      case 'video':
        return (
          <MediaViewer>
            <video controls style={{ maxWidth: '100%', maxHeight: '100%' }}>
              <source src={attachment.url} />
              Your browser does not support the video tag.
            </video>
          </MediaViewer>
        );
      case 'audio':
        return (
          <MediaViewer>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
              {getFileIcon(attachment, 'xlarge')}
              <audio controls style={{ width: '80%' }}>
                <source src={attachment.url} />
                Your browser does not support the audio tag.
              </audio>
              <div style={{ color: 'white', textAlign: 'center' }}>
                <h3>{displayName}</h3>
              </div>
            </div>
          </MediaViewer>
        );
      case 'pdf':
        return (
          <MediaViewer>
            <iframe
              src={`${attachment.url}#toolbar=1&navpanes=0&scrollbar=1`}
              title={displayName}
              style={{ width: '100%', height: '100%', border: 'none' }}
            />
          </MediaViewer>
        );
      default:
        return (
          <MediaViewer>
            <div className="unsupported-file">
              <div className="file-icon">
                {getFileIcon(attachment, 'xlarge')}
              </div>
              <div className="file-info">
                <h3 style={{ color: 'black' }}>{displayName}</h3>
                <p style={{ color: 'black' }}>File type: {attachment.fileType || 'Unknown'}</p>
                <p style={{ color: 'black' }}>Click download to view this file</p>
              </div>
            </div>
          </MediaViewer>
        );
    }
  };

  const renderBottomThumbnails = () => {
    if (simpleMode || validAttachments.length <= 1) return null;
    return (
      <BottomThumbnailSection>
        <ThumbnailList ref={thumbnailListRef}>
          {validAttachments.map((attachment, index) => (
            <ThumbnailItem
              key={attachment.id || index}
              onClick={() => handleImageChange(index)}
              isActive={index === lightboxIndex}
              data-thumbnail-index={index}
            >
              {detectFileType(attachment) === 'image' ? (
                <img
                  src={attachment.url}
                  alt={getDisplayName(attachment)}
                />
              ) : detectFileType(attachment) === 'video' ? (
                <video
                  src={attachment.url}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
                />
              ) : (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  fontSize: '0.5rem',
                  gap: '0.125rem'
                }}>
                  {getFileIcon(attachment, 'small')}
                  <div style={{
                    fontSize: '0.375rem',
                    textAlign: 'center',
                    lineHeight: '1',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '2.5rem'
                  }}>
                    {getDisplayName(attachment)}
                  </div>
                </div>
              )}
            </ThumbnailItem>
          ))}
        </ThumbnailList>
      </BottomThumbnailSection>
    );
  };

  const renderDetailsPanel = () => {
    if (simpleMode || !showDetailsPanel) return null;
    return (
      <DetailsSection className="details-section" $isVisible={showDetailsPanel}>
        <DetailsHeader>
          <DetailsTitle level={5}>Attachment Details</DetailsTitle>
        </DetailsHeader>
        <DetailsContent>
          <StyledDescriptions column={1} size="small" colon={false}>
            {validAttachments[lightboxIndex]?.activityMessage && (
              <Descriptions.Item label="Caption">
                <Text>{validAttachments[lightboxIndex].activityMessage}</Text>
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Source">
              <Text style={{ textTransform: 'capitalize' }}>
                {validAttachments[lightboxIndex]?.source || 'N/A'}
              </Text>
            </Descriptions.Item>
            {validAttachments[lightboxIndex]?.workpackTitle && (
              <Descriptions.Item label="Checklist Title">
                <DetailText>{validAttachments[lightboxIndex].workpackTitle}</DetailText>
              </Descriptions.Item>
            )}
            {validAttachments[lightboxIndex]?.workpackStatus && (
              <Descriptions.Item label="Status">
                <Text>{validAttachments[lightboxIndex].workpackStatus}</Text>
              </Descriptions.Item>
            )}
            {validAttachments[lightboxIndex]?.updatedBy && (
              <Descriptions.Item label="Uploaded By">
                <Text>{validAttachments[lightboxIndex].updatedBy}</Text>
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Created At">
              <Text>{formatDate(validAttachments[lightboxIndex]?.createdAt)}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="File Type">
              <Flex align="center" gap="small">
                {getFileIcon(validAttachments[lightboxIndex], 'small')}
                <Text>{validAttachments[lightboxIndex]?.fileType || 'N/A'}</Text>
              </Flex>
            </Descriptions.Item>
            <Descriptions.Item label="Category">
              <Text style={{ textTransform: 'capitalize' }}>
                {detectFileType(validAttachments[lightboxIndex])}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="File Size">
              <Text>{formatFileSize(validAttachments[lightboxIndex]?.fileSize)}</Text>
            </Descriptions.Item>
          </StyledDescriptions>
        </DetailsContent>
      </DetailsSection>
    );
  };

  const showZoomControls = currentFileType === 'image';
  const maxZoom = simpleMode ? 3 : 5;
  const hasAppendItem = Boolean(appendItem);
  const shouldShowGalleryItems = validAttachments.length > 0 || hasAppendItem;

  return (
    <div className={className}>
      {!simpleMode && title && <div style={{ marginBottom: '0.5rem', color: '#A6A6A6', fontSize: '0.875rem' }}>{title}</div>}
      {simpleMode && title && (
        <div style={{ marginBottom: '0.5rem', color: '#A6A6A6', fontSize: '0.875rem' }}>{title}</div>
      )}
      {!shouldShowGalleryItems ? (
        simpleMode ? (
          <SimpleEmptyContainer>
            {emptyMessage}
          </SimpleEmptyContainer>
        ) : (
          <EmptyAttachmentCard>
            <Empty
              description={emptyMessage}
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </EmptyAttachmentCard>
        )
      ) : (
        <AttachmentGalleryScroll $wrap={wrap}>
          {validAttachments.map((attachment, index) => renderThumbnail(attachment, index))}
          {appendItem}
        </AttachmentGalleryScroll>
      )}
      {lightboxOpen && <GlassOverlay onClick={handleOverlayClick} />}
      {lightboxOpen && validAttachments && validAttachments.length > 0 && (
        <UnifiedModal $simpleMode={simpleMode}>
          <MainContent $showDetails={showDetailsPanel} $simpleMode={simpleMode}>
            <ImageSection
              className="image-section"
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              $zoomLevel={zoomLevel}
              $isDragging={dragState.isDragging}
              $fileType={currentFileType}
              $showDetails={showDetailsPanel}
              $simpleMode={simpleMode}
            >
              {renderMediaViewer(validAttachments[lightboxIndex])}
              <CloseButton
                onClick={() => {
                  setLightboxOpen(false);
                  setShowDetailsPanel(false);
                }}
              >
                ×
              </CloseButton>
              <ImageCounter>
                {lightboxIndex + 1} of {validAttachments.length}
              </ImageCounter>
              <ZoomControls>
                {showZoomControls && (
                  <>
                    {simpleMode ? (
                      <button onClick={handleZoomOut} disabled={zoomLevel <= 0.5}>
                        <MinusOutlined />
                      </button>
                    ) : (
                      <StyledButton onClick={handleZoomOut} disabled={zoomLevel <= 0.5} icon={<MinusOutlined />} />
                    )}
                    {simpleMode ? (
                      <button onClick={handleZoomReset}>
                        <ReloadOutlined />
                      </button>
                    ) : (
                      <StyledButton onClick={handleZoomReset} icon={<ReloadOutlined />} />
                    )}
                    {simpleMode ? (
                      <button onClick={handleZoomIn} disabled={zoomLevel >= maxZoom}>
                        <PlusOutlined />
                      </button>
                    ) : (
                      <StyledButton onClick={handleZoomIn} disabled={zoomLevel >= maxZoom} icon={<PlusOutlined />} />
                    )}
                  </>
                )}
                {!simpleMode && (
                  <DetailsToggleButton onClick={() => setShowDetailsPanel(!showDetailsPanel)}>
                    {showDetailsPanel ? <InfoOutlined /> : <InfoCircleOutlined />}
                  </DetailsToggleButton>
                )}
                {!simpleMode && (
                  <DateDisplay>
                    <CalendarOutlined />
                    {formatDate(validAttachments[lightboxIndex]?.createdAt)}
                  </DateDisplay>
                )}
                {validAttachments[lightboxIndex]?.workpackTitle && (
                  <ChecklistTitleDisplay>
                    <FileTextOutlined />
                    {validAttachments[lightboxIndex].workpackTitle}
                  </ChecklistTitleDisplay>
                )}
                {simpleMode ? (
                  <button onClick={handleDownload}>
                    <DownloadOutlined />
                  </button>
                ) : (
                  <StyledButton onClick={handleDownload} icon={<DownloadOutlined />} />
                )}
              </ZoomControls>
              {showZoomControls && (
                <ZoomInfo>
                  {Math.round(zoomLevel * 100)}%
                </ZoomInfo>
              )}
              {validAttachments.length > 1 && (
                <>
                  <NavigationButton
                    className="prev"
                    onClick={() => handleImageChange(Math.max(0, lightboxIndex - 1))}
                    disabled={lightboxIndex === 0}
                  >
                    ‹
                  </NavigationButton>
                  <NavigationButton
                    className="next"
                    onClick={() => handleImageChange(Math.min(validAttachments.length - 1, lightboxIndex + 1))}
                    disabled={lightboxIndex === validAttachments.length - 1}
                  >
                    ›
                  </NavigationButton>
                </>
              )}
            </ImageSection>
            {renderDetailsPanel()}
          </MainContent>
          {renderBottomThumbnails()}
        </UnifiedModal>
      )}
    </div>
  );
};

export default AttachmentGallery;
