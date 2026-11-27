import sampleAutumnMountain from '../assets/images/sample_autumn_mountain_1795738787777.jpg';
import sampleCeramicStudio from '../assets/images/sample_ceramic_studio_1795738789266.jpg';
import sampleHanokCourtyard from '../assets/images/sample_hanok_courtyard_1795738787938.jpg';
import sampleJejuCoast from '../assets/images/sample_jeju_coast_1795738788116.jpg';
import type { ClosingPageData, CoverPageData, PhotoPage } from '../types/album';

export const SAMPLE_ALBUM_TITLE = '빛과 결의 기록';

export const SAMPLE_COVER_INFO: CoverPageData = {
  subtitle: '계절의 빛과 고요한 풍경을 담은 작은 사진집',
  author: '김서연',
  date: '2026. 11. 26.',
};

export const SAMPLE_CLOSING_PAGE: ClosingPageData = {
  title: '기록을 마치며',
  message:
    '지나가는 계절의 빛과 조용한 순간들을 한 장씩 모았습니다. 오래도록 꺼내어 볼 수 있는 작은 기록으로 남기를 바랍니다.',
  signature: '2026년 가을의 기록',
};

export const SAMPLE_PHOTOS: PhotoPage[] = [
  {
    id: 'sample-1',
    src: sampleJejuCoast,
    fileName: 'jeju_coast.jpg',
    title: '성산의 해무',
    description:
      '해 질 녘 갯바위 위로 낮게 깔린 바다 안개와 은빛 억새 사이로 스며든 마지막 햇살을 담았습니다.',
    width: 1200,
    height: 900,
    isObjectUrl: false,
  },
  {
    id: 'sample-2',
    src: sampleHanokCourtyard,
    fileName: 'hanok_courtyard.jpg',
    title: '비 갠 뒤 한옥 마당',
    description:
      '소나기가 지나간 오후, 젖은 박석 위로 처마의 그림자가 고요하게 내려앉은 순간입니다.',
    width: 900,
    height: 1200,
    isObjectUrl: false,
  },
  {
    id: 'sample-3',
    src: sampleAutumnMountain,
    fileName: 'autumn_mountain.jpg',
    title: '새벽 능선의 운해',
    description:
      '이른 아침 산등성이를 감싸 안은 짙은 안개와 단풍 든 능선이 겹겹이 이어지는 풍경입니다.',
    width: 1280,
    height: 720,
    isObjectUrl: false,
  },
  {
    id: 'sample-4',
    src: sampleCeramicStudio,
    fileName: 'ceramic_studio.jpg',
    title: '햇살 머금은 흙그릇',
    description:
      '작업실 창가로 들어온 오후의 빛 아래에서 서서히 마르고 있는 투박한 백자 다완들입니다.',
    width: 1200,
    height: 900,
    isObjectUrl: false,
  },
];
