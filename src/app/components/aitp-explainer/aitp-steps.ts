export interface ExplainerStep {
  text: string
  seconds: number
}

export const AITP_STEPS: ExplainerStep[] = [
  { text: 'Rheumatoid arthritis (RA) is a heterogeneous autoimmune disease', seconds: 5 },
  { text: 'The same medicine works for some patients and fails for others.', seconds: 6 },
  { text: 'Each patient has different dysregulated immune cells known as disease heterogeneity.', seconds: 6.5 },
  { text: 'Traditional diagnosis cannot easily tell which immune cells are dysregulated.', seconds: 5.5 },
  { text: 'A synovium biopsy is sequenced cell by cell with single-cell RNA sequencing (scRNA-seq).', seconds: 7 },
  { text: 'AITP is a healthtech AI model by ONITO that counts cell types, calculates relative abundance of immune cells and recommends target disease-modifying antirheumatic drugs (DMARDs) of every cell.', seconds: 9 },
  { text: 'Counting each cell type reveals the cell-type abundance phenotype (CTAP).', seconds: 7 },
  { text: 'RA medicines target specific causes of inflammation: TNF-α, IL-6 or B cells.', seconds: 7 },
  { text: 'AITP matches the CTAP to one of 14 US FDA-approved RA medicines.', seconds: 7 },
  { text: 'Precision medicine: each patient gets a medicine matched to their own immune cells and likely to work the first time.', seconds: 6.5 },
  { text: 'Every step follows transparent and explainable rules', seconds: 5.5 },
  { text: 'Based on research by Soumya Raychaudhuri at Boston\'s Broad Institute', seconds: 6 }
]
