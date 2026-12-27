// Same names and order as models/network_anomaly_tree_features.joblib
const names = (text) => text.trim().split('\n').map((name) => name.trim())

export const FEATURE_GROUPS = [
  {
    title: 'Flow basics',
    features: names(`
      Destination Port
      Flow Duration
      Total Fwd Packets
      Total Backward Packets
      Total Length of Fwd Packets
      Total Length of Bwd Packets`),
  },
  {
    title: 'Packet length per direction',
    features: names(`
      Fwd Packet Length Max
      Fwd Packet Length Min
      Fwd Packet Length Mean
      Fwd Packet Length Std
      Bwd Packet Length Max
      Bwd Packet Length Min
      Bwd Packet Length Mean
      Bwd Packet Length Std`),
  },
  {
    title: 'Rates and inter-arrival times',
    features: names(`
      Flow Bytes/s
      Flow Packets/s
      Flow IAT Mean
      Flow IAT Std
      Flow IAT Max
      Flow IAT Min
      Fwd IAT Total
      Fwd IAT Mean
      Fwd IAT Std
      Fwd IAT Max
      Fwd IAT Min
      Bwd IAT Total
      Bwd IAT Mean
      Bwd IAT Std
      Bwd IAT Max
      Bwd IAT Min`),
  },
  {
    title: 'Flags and headers',
    features: names(`
      Fwd PSH Flags
      Bwd PSH Flags
      Fwd URG Flags
      Bwd URG Flags
      Fwd Header Length
      Bwd Header Length
      Fwd Packets/s
      Bwd Packets/s`),
  },
  {
    title: 'Packet statistics and flag counts',
    features: names(`
      Min Packet Length
      Max Packet Length
      Packet Length Mean
      Packet Length Std
      Packet Length Variance
      FIN Flag Count
      SYN Flag Count
      RST Flag Count
      PSH Flag Count
      ACK Flag Count
      URG Flag Count
      CWE Flag Count
      ECE Flag Count
      Down/Up Ratio
      Average Packet Size
      Avg Fwd Segment Size
      Avg Bwd Segment Size
      Fwd Header Length.1`),
  },
  {
    title: 'Bulk and subflow',
    features: names(`
      Fwd Avg Bytes/Bulk
      Fwd Avg Packets/Bulk
      Fwd Avg Bulk Rate
      Bwd Avg Bytes/Bulk
      Bwd Avg Packets/Bulk
      Bwd Avg Bulk Rate
      Subflow Fwd Packets
      Subflow Fwd Bytes
      Subflow Bwd Packets
      Subflow Bwd Bytes`),
  },
  {
    title: 'Window, active and idle',
    features: names(`
      Init_Win_bytes_forward
      Init_Win_bytes_backward
      act_data_pkt_fwd
      min_seg_size_forward
      Active Mean
      Active Std
      Active Max
      Active Min
      Idle Mean
      Idle Std
      Idle Max
      Idle Min`),
  },
]

export const FEATURES = FEATURE_GROUPS.flatMap((group) => group.features)

export const isValidValue = (value) =>
  String(value ?? '').trim() !== '' && Number.isFinite(Number(value))

// CIC-IDS2017 CSVs have padded headers and repeat "Fwd Header Length".
// pandas renames the repeat to ".1", so do the same here.
function readHeader(line) {
  const seen = {}
  return line.replace(/^\uFEFF/, '').split(',').map((cell) => {
    const name = cell.trim()
    const count = seen[name] ?? 0
    seen[name] = count + 1
    return count ? `${name}.${count}` : name
  })
}

export function parseCsv(text, limit = 200) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim())
  if (lines.length < 2) throw new Error('The CSV needs a header row and at least one data row.')

  const header = readHeader(lines[0])
  const missing = FEATURES.filter((name) => !header.includes(name))
  if (missing.length) {
    throw new Error(`CSV is missing ${missing.length} columns, for example: ${missing.slice(0, 3).join(', ')}`)
  }

  return lines.slice(1, limit + 1).map((line) => {
    const cells = line.split(',')
    const row = Object.fromEntries(header.map((name, i) => [name, (cells[i] ?? '').trim()]))
    return {
      label: row.Label ?? null,
      values: Object.fromEntries(FEATURES.map((name) => [name, row[name]])),
    }
  })
}