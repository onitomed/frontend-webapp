import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';

interface Ref {
  label: string,
  url: string
}

interface Tool {
  name: string,
  summary: string,
  details?: string,
  refs: Ref[],
  route?: string,
  url?: string
}

interface Region {
  name: string,
  keywords: string,
  tools: Tool[]
}

const REGIONS: Region[] = [
  {
    name: 'Joints and immunity',
    keywords: 'arthritis rheumatoid autoimmune joint immune synovium',
    tools: [{
      name: 'AITP',
      summary: 'Autoimmune treatment planner for rheumatoid arthritis.',
      route: '/aitp',
      refs: [
        { label: 'RA Atlas CITEseq repository', url: 'https://github.com/Immunogenomics/RA_Atlas_CITEseq/' },
        { label: 'Immunogenomics cell-gene cluster', url: 'https://immunogenomics.io/ampra2/' }
      ]
    }]
  },
  {
    name: 'Cancer',
    keywords: 'cancer tumour tumor oncology clinical trials treatment',
    tools: [{
      name: 'OnCo',
      summary: 'Cancers by type, approved treatments, new biotechnologies and clinical trials.',
      url: 'https://onco.cc/',
      refs: [
        { label: 'OnCo repository', url: 'https://github.com/judegomila/OnCo' },
        { label: 'Jude Gomila', url: 'https://judegomila.com/' }
      ]
    }]
  },
  {
    name: 'Heart',
    keywords: 'heart cardiac ecg ekg structural heart disease',
    tools: [{
      name: 'EchoNext',
      summary: 'Reads 12-lead ECGs for structural heart disease.',
      details: 'Developed by Pierre Elias at Columbia University, New York, United States.',
      refs: [
        { label: 'EchoNext paper', url: 'https://doi.org/10.1038/s41586-025-09227-0' },
        { label: 'EchoNext repository', url: 'https://github.com/PierreElias/IntroECG' },
        { label: 'Pierre Elias', url: 'https://www.columbiacardiology.org/profile/pierre-elias-md' }
      ]
    }]
  },
  {
    name: 'Metabolism',
    keywords: 'metabolism diabetes liver kidney digital twin hba1c insulin',
    tools: [{
      name: 'HumanGEO',
      summary: 'A metabolic digital twin of liver, stomach and intestinal health.',
      details: 'Reads kidney function, liver function, complete blood count, HbA1c, insulin and urine routine reports. Trained on real patient data to model metabolism over time, including liver fat, pancreatic failure and digestive hormones. Powered by the HumanGEMlib Python library. Made by CTO Noorul Ali.',
      refs: [
        { label: 'HumanGEMlib repository', url: 'https://github.com/matrixdex/diabetessubtype/tree/main' },
        { label: 'Application note', url: 'https://matrixdex.github.io/researchdex/subtypesoftype2diabetesfromgeneticknockoutsinhumangemgenomescalemodelshow5signaturemetabolicstates.html' }
      ]
    }]
  },
  {
    name: 'Kidney and urine',
    keywords: 'urine kidney bladder catheter bag',
    tools: [{
      name: 'PPBag',
      summary: 'A smart urine bag that measures and tests urine automatically.',
      details: 'Gauges urine volume and runs a paper-based urine test. Digital report data in 1 hour over Bluetooth or WiFi.',
      refs: [{ label: 'Early prototype video', url: 'https://www.instagram.com/reel/DK--rN6onX-/' }]
    }]
  },
  {
    name: 'Infection',
    keywords: 'infection antibiotic resistance amr pathogen sexual health std hiv aids',
    tools: [
      {
        name: 'Precision AMR',
        summary: 'Tackles antimicrobial resistance with pathogen sequencing and drug susceptibility.',
        details: 'Identifies resistant pathogens and logs the sequences of new ones. Designed by Shaikh Mohammad Omar Faruk.',
        refs: [{ label: 'Shaikh Mohammad Omar Faruk', url: 'https://connects.catalyst.harvard.edu/Profiles/display/Person/200563' }]
      },
      {
        name: 'STDinfo',
        summary: 'Works out the transmission risk of sexually transmitted diseases between two people without sharing reports.',
        details: 'Cryptographically secure, so neither person sees the other\'s reports. Made by CTO Noorul Ali.',
        refs: [
          { label: 'Application note', url: 'https://matrixdex.github.io/researchdex/stdinfosecuremultipartycomputationtoinfertransmissionriskfrom2sexuallytransmitteddiseasesstdstestreports.html' },
          { label: 'STDinfo repository', url: 'https://github.com/alinoorul/stdinfo' }
        ]
      }
    ]
  },
  {
    name: 'Whole record',
    keywords: 'similar patients treatments outcomes clinical trials record search',
    tools: [{
      name: 'Patient Similarity Search',
      summary: 'Finds similar patients, treatments, eligible clinical trials and outcomes across health records.',
      refs: []
    }]
  }
]

@Component({
    selector: 'app-models',
    templateUrl: './models.component.html',
    styleUrls: ['./models.component.css'],
    standalone: false
})
export class ModelsComponent {
  query = ''

  constructor(private titleService: Title) {
    this.titleService.setTitle("Tools - ONITO");
  }

  get regions(): Region[] {
    const query = this.query.trim().toLowerCase()
    return REGIONS.filter((region) => !query ||
      [region.name, region.keywords, ...region.tools.map((tool) => `${tool.name} ${tool.summary} ${tool.details ?? ''}`)].join(' ').toLowerCase().includes(query))
  }

  available(region: Region): boolean {
    return region.tools.some((tool) => tool.route || tool.url)
  }
}
