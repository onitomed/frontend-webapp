import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';

interface Tool {
  name: string
  summary?: string
  details?: string
  refs: { label: string, url: string }[]
  route?: string
  url?: string
}

@Component({
    selector: 'app-models',
    templateUrl: './models.component.html',
    styleUrls: ['./models.component.css'],
    standalone: false
})
export class ModelsComponent {
  query = ''
  tools: Tool[] = [
    {
      name: 'AITP',
      summary: 'Autoimmune Treatment Planner for rheumatoid arthritis',
      refs: [
        { label: 'RA Atlas CITEseq repository', url: 'https://github.com/Immunogenomics/RA_Atlas_CITEseq/' },
        { label: 'Immunogenomics Cell-Gene Cluster', url: 'https://immunogenomics.io/ampra2/' }
      ],
      route: '/aitp'
    },
    {
      name: 'RxScout',
      summary: 'Hard-to-find precision medicines sourced for you',
      refs: [],
      route: '/rxscout'
    },
    {
      name: 'OnCo',
      summary: 'Cancer information website lists cancers by type, approved treatments, new biotechnologies, clinical trials and more',
      refs: [
        { label: 'OnCo repository', url: 'https://github.com/judegomila/OnCo' },
        { label: 'Jude Gomila', url: 'https://judegomila.com/' }
      ],
      url: 'https://onco.cc/'
    },
    {
      name: 'EchoNext',
      summary: 'ECG reader for Structural Heart Disease',
      details: `Diagnoses structural heart disease from 12-lead ECG. Developed by <a href="https://www.columbiacardiology.org/profile/pierre-elias-md">Pierre Elias</a> at Columbia University, New York, United States.`,
      refs: [
        { label: 'EchoNext paper', url: 'https://doi.org/10.1038/s41586-025-09227-0' },
        { label: 'EchoNext repository', url: 'https://github.com/PierreElias/IntroECG' }
      ]
    },
    {
      name: 'HumanGEO',
      summary: 'Metabolic digital twin',
      details: 'Digital software models liver, stomach, gastric, and intestinal health; collectively called metabolic health. Input data are kidney function test (KFT), liver function test (LFT), complete blood count (CBC), Hb1Ac level, insulin level, and urine routine reports. Trained to model metabolism over time on real patient data, HumanGEO latent representation holds mechanistic insight into metabolic dysregulation, liver fat deposition, pancreatic failure and digestive hormone dysregulation. Powered by HumanGEMlib Python library. Made by CTO Noorul Ali.',
      refs: [
        { label: 'HumanGEMlib repository', url: 'https://github.com/matrixdex/diabetessubtype/tree/main' },
        { label: 'Application Note', url: 'https://matrixdex.github.io/researchdex/subtypesoftype2diabetesfromgeneticknockoutsinhumangemgenomescalemodelshow5signaturemetabolicstates.html' }
      ]
    },
    {
      name: 'PPBag',
      summary: 'Smart Urine Bag',
      details: 'Smart urine bag for automated urine measurement and diagnostics. Gauge urine volume. Paper-based urine test. Digital report data in 1 hour. Bluetooth/WiFi connectivity.',
      refs: [
        { label: 'Early prototype video', url: 'https://www.instagram.com/reel/DK--rN6onX-/?utm_source=ig_web_copy_link' }
      ]
    },
    {
      name: 'STDinfo',
      summary: 'AIDS Risk Quantifier',
      details: 'Software plugin to determine transmission risk of sexually transmitted diseases (STD) between 2 persons without sharing medical reports. Cryptographically secure to hide sensitive patient data. Made by CTO Noorul Ali.',
      refs: [
        { label: 'Application Note', url: 'https://matrixdex.github.io/researchdex/stdinfosecuremultipartycomputationtoinfertransmissionriskfrom2sexuallytransmitteddiseasesstdstestreports.html' },
        { label: 'STDinfo repository', url: 'https://github.com/alinoorul/stdinfo' }
      ]
    },
    {
      name: 'Precision AMR',
      details: `Tackle antimicrobial resistance (AMR) with pathogen sequencing, antimicrobial susceptibility and resistance drug identification and sequence logging of novel resistant pathogens. Designed by <a href="https://connects.catalyst.harvard.edu/Profiles/display/Person/200563">Shaikh Mohammad Omar Faruk</a>.`,
      refs: []
    },
    {
      name: 'Patient Similarity Search',
      summary: 'Horizontal vector search on longitudinal health records. Search similar patients, treatments, eligible clinical trials, and outcomes.',
      refs: []
    }
  ]

  constructor(private titleService: Title) {
    this.titleService.setTitle("Tools - ONITO");
  }

  get filtered() {
    const words = this.query.toLowerCase().split(/\s+/).filter(Boolean)
    return this.tools.filter(tool => {
      const text = [tool.name, tool.summary, tool.details?.replace(/<[^>]+>/g, '')].join(' ').toLowerCase()
      return words.every(word => text.includes(word))
    })
  }
}
