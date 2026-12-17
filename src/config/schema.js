export const TARGET_COLUMNS = [
  { key: 'songName', label: 'שם שיר', col: 'A', defaultEmpty: false },
  { key: 'artistName', label: 'שם מבצע', col: 'B', defaultEmpty: false },
  { key: 'albumName', label: 'שם אלבום', col: 'C', defaultEmpty: false },
  { key: 'version', label: 'ורסיה', col: 'D', defaultEmpty: false },
  { key: 'duration', label: 'אורך שיר', col: 'E', defaultEmpty: false },
  { key: 'masterOwner', label: 'בעל מאסטר', col: 'F', defaultEmpty: true },
  { key: 'isrc', label: 'ISRC', col: 'G', defaultEmpty: false },
  { key: 'recordingYear', label: 'שנת הקלטה', col: 'H', defaultEmpty: false },
  { key: 'logo', label: 'לוגו', col: 'I', defaultEmpty: true },
  { key: 'pLine', label: 'P', col: 'J', defaultEmpty: false },
];

export const DEFAULT_SETTINGS = {
  minRecordingYear: 1965,
  minOwnershipPercent: 100,
  maxRowsPerSheet: 65536,
};
