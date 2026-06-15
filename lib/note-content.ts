// =============================================================
// BioArtLab — Hardcoded Note Content (Phase 1)
// Will migrate to MDX / Supabase in a future phase.
// Each entry maps slug → structured content blocks.
// =============================================================

export interface NoteSection {
  type: "paragraph" | "heading" | "subheading" | "callout" | "list" | "keyterms" | "summary";
  content?: string;
  items?: string[];
  label?: string; // for callout
  terms?: { term: string; definition: string }[]; // for keyterms
}

export interface NoteContent {
  slug: string;
  sections: NoteSection[];
}

export const NOTE_CONTENT: Record<string, NoteContent> = {
  // ─── Cell Membrane ──────────────────────────────────────────
  "cell-membrane-structure": {
    slug: "cell-membrane-structure",
    sections: [
      {
        type: "paragraph",
        content:
          "The plasma membrane is one of the most fundamental structures in all of biology. It defines the boundary of every living cell, separating the intracellular environment from the extracellular milieu. Far from being a passive barrier, the cell membrane is a dynamic, highly organised structure that controls the passage of ions and molecules, mediates cell signalling, and participates in cell recognition. Its structural foundation is described by the Fluid Mosaic Model, first proposed by Singer and Nicolson in 1972.",
      },
      {
        type: "heading",
        content: "The Phospholipid Bilayer",
      },
      {
        type: "paragraph",
        content:
          "The core of the membrane is formed by two opposing leaflets of phospholipid molecules. Each phospholipid has a hydrophilic (water-loving) head consisting of a glycerol backbone, a phosphate group, and a polar head group such as choline or serine. Attached to the glycerol are two hydrophobic (water-fearing) fatty acid tails — typically one saturated (straight) and one unsaturated (kinked). In an aqueous environment, thermodynamics drives phospholipids to self-assemble such that their tails face inward, away from water, and their heads face outward toward the cytoplasm and extracellular fluid. This spontaneous organisation yields the bilayer.",
      },
      {
        type: "callout",
        label: "Key Insight",
        content:
          "The amphipathic nature of phospholipids — having both hydrophilic and hydrophobic regions — is the molecular force behind bilayer self-assembly. No energy input is required; it is driven entirely by the hydrophobic effect and thermodynamic stability.",
      },
      {
        type: "heading",
        content: "Membrane Fluidity",
      },
      {
        type: "paragraph",
        content:
          "The membrane is not rigid. Phospholipids move laterally at rates of millions of positions per second, giving the membrane a fluid, liquid-crystalline character at physiological temperatures. Several factors govern membrane fluidity. Cholesterol molecules, intercalated between phospholipid tails, act as a fluidity buffer: at high temperatures, cholesterol restrains excessive lateral movement, preventing the membrane from becoming too fluid; at low temperatures, it disrupts tight packing, preventing crystallisation and maintaining fluidity. Unsaturated fatty acid tails, because of their double-bond kinks, cannot pack as tightly as saturated tails, thereby increasing fluidity.",
      },
      {
        type: "list",
        content: "Factors increasing membrane fluidity:",
        items: [
          "Short fatty acid tail length — less van der Waals interactions",
          "Greater degree of unsaturation — double bond kinks prevent close packing",
          "Higher temperature — increased thermal energy of lipid molecules",
          "Lower cholesterol content at elevated temperatures",
        ],
      },
      {
        type: "heading",
        content: "Membrane Proteins",
      },
      {
        type: "paragraph",
        content:
          "Proteins embedded within or associated with the membrane are described by the 'mosaic' part of the fluid mosaic model. They are divided into two major classes. Integral (intrinsic) proteins span the entire bilayer and are called transmembrane proteins. They possess hydrophobic regions that interact with the lipid tails and hydrophilic regions that protrude into the aqueous phases. They include ion channels, carrier proteins (facilitating diffusion and active transport), receptor proteins (binding extracellular ligands such as hormones), and enzymes. Peripheral (extrinsic) proteins are not embedded in the bilayer; they associate with the membrane surface via electrostatic and hydrogen-bond interactions with the heads of lipids or with integral proteins. They are more easily extracted and often function in signal transduction and cytoskeletal anchoring.",
      },
      {
        type: "subheading",
        content: "Glycoproteins and Glycolipids",
      },
      {
        type: "paragraph",
        content:
          "The outer leaflet of the membrane is decorated with carbohydrate chains covalently attached to proteins (glycoproteins) and lipids (glycolipids). Together these form the glycocalyx — a carbohydrate-rich coat on the extracellular surface. The glycocalyx is essential for cell recognition: the oligosaccharide chains of glycoproteins act as identity markers, enabling cells to recognise one another and bind specifically to other cells or extracellular matrix components. Blood group antigens (ABO system) are classical examples of glycolipid-based cell identity markers.",
      },
      {
        type: "heading",
        content: "Membrane Transport",
      },
      {
        type: "paragraph",
        content:
          "The selective permeability of the plasma membrane is its most functionally critical property. Small, non-polar molecules such as O₂ and CO₂ dissolve directly in the lipid bilayer and diffuse freely across the membrane following their concentration gradients (simple diffusion). Small polar, uncharged molecules like water and urea can also cross, albeit slowly. Water movement is greatly accelerated by aquaporin channel proteins. In contrast, ions (Na⁺, K⁺, Ca²⁺, Cl⁻) and large polar molecules (glucose, amino acids) cannot cross the hydrophobic core unaided. They require specific protein-mediated transport mechanisms.",
      },
      {
        type: "list",
        content: "Major transport mechanisms:",
        items: [
          "Simple diffusion — non-polar solutes, no protein needed, follows concentration gradient",
          "Facilitated diffusion — polar/charged solutes via channel or carrier proteins, no energy required, follows gradient",
          "Active transport — movement against concentration gradient, requires ATP (e.g., Na⁺/K⁺-ATPase pump)",
          "Endocytosis / Exocytosis — bulk transport of macromolecules via vesicle formation",
        ],
      },
      {
        type: "heading",
        content: "The Na⁺/K⁺-ATPase: A Critical Pump",
      },
      {
        type: "paragraph",
        content:
          "One of the best-studied active transport proteins is the Na⁺/K⁺-ATPase (sodium-potassium pump). For every ATP hydrolysed, it transports 3 Na⁺ ions out of the cell and 2 K⁺ ions into the cell, maintaining the low intracellular Na⁺ and high intracellular K⁺ concentrations that are essential for resting membrane potential, cell volume regulation, and the function of secondary active transporters. Inhibition of this pump by cardiac glycosides like ouabain or digoxin leads to dramatic changes in excitable cell activity, which is why digoxin is used therapeutically in heart failure.",
      },
      {
        type: "callout",
        label: "Clinical Link",
        content:
          "Disruption of membrane transport proteins underlies many diseases. Cystic fibrosis is caused by mutations in CFTR (Cystic Fibrosis Transmembrane Conductance Regulator), a Cl⁻ channel integral protein. Loss of functional CFTR leads to thick, dehydrated mucus in the lungs and other organs.",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: The plasma membrane is a phospholipid bilayer whose fluidity is regulated by cholesterol and fatty acid composition. The Fluid Mosaic Model describes a dynamic structure in which integral and peripheral proteins are embedded in or associated with the lipid bilayer. The glycocalyx on the outer surface mediates cell recognition. The membrane's selective permeability is achieved through simple diffusion, facilitated diffusion, and active transport — the latter requiring ATP input to move solutes against their concentration gradients.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Amphipathic", definition: "Having both hydrophilic and hydrophobic regions in the same molecule." },
          { term: "Fluid Mosaic Model", definition: "The Singer-Nicolson model (1972) describing the membrane as a fluid lipid bilayer with embedded proteins." },
          { term: "Glycocalyx", definition: "The carbohydrate-rich coat on the extracellular face of the plasma membrane, formed by glycoproteins and glycolipids." },
          { term: "Integral Protein", definition: "A transmembrane protein embedded within the lipid bilayer, with hydrophobic domains spanning the membrane core." },
          { term: "Active Transport", definition: "Movement of solutes against a concentration gradient, requiring energy (typically from ATP hydrolysis)." },
        ],
      },
    ],
  },

  // ─── Mitosis vs Meiosis ──────────────────────────────────────
  "mitosis-vs-meiosis": {
    slug: "mitosis-vs-meiosis",
    sections: [
      {
        type: "paragraph",
        content:
          "Cell division is the fundamental process by which life reproduces itself at the cellular level. Eukaryotic cells employ two distinct types of nuclear division: mitosis, which produces genetically identical daughter cells for growth and repair, and meiosis, which produces genetically diverse haploid gametes for sexual reproduction. Understanding the mechanistic differences between these two processes is essential for any student of cell biology, genetics, and developmental biology.",
      },
      {
        type: "heading",
        content: "Mitosis: Faithful Chromosome Segregation",
      },
      {
        type: "paragraph",
        content:
          "Mitosis is a single division cycle that produces two daughter cells, each with the same chromosome number (2n) and genetic content as the parent cell. It is preceded by S phase of the cell cycle, during which the entire genome is faithfully replicated. Each chromosome now consists of two identical sister chromatids joined at the centromere. Mitosis is divided into five classical phases: prophase, prometaphase, metaphase, anaphase, and telophase, followed by cytokinesis (cytoplasmic division).",
      },
      {
        type: "list",
        content: "Stages of Mitosis:",
        items: [
          "Prophase — Chromatin condenses into visible chromosomes; mitotic spindle begins to form from centrosomes; nucleolus disappears.",
          "Prometaphase — Nuclear envelope breaks down; spindle microtubules attach to kinetochores of sister chromatids.",
          "Metaphase — Chromosomes align at the metaphase plate (cell equator); kinetochore attachment to spindle microtubules from both poles (bi-orientation) is verified by the Spindle Assembly Checkpoint (SAC).",
          "Anaphase — Cohesin (the protein holding sister chromatids together) is cleaved by separase; sister chromatids are pulled to opposite poles by shortening kinetochore microtubules.",
          "Telophase — Nuclear envelopes re-form around each chromosome set; chromosomes decondense; cytokinesis begins (contractile ring in animals; cell plate in plants).",
        ],
      },
      {
        type: "callout",
        label: "Checkpoint",
        content:
          "The Spindle Assembly Checkpoint (SAC) is a critical surveillance mechanism. It prevents anaphase onset until every kinetochore has achieved proper bi-polar attachment to spindle microtubules. Errors in this checkpoint lead to chromosome mis-segregation and aneuploidy — a hallmark of cancer cells.",
      },
      {
        type: "heading",
        content: "Meiosis: Halving the Genome for Sexual Reproduction",
      },
      {
        type: "paragraph",
        content:
          "Meiosis consists of two sequential divisions (Meiosis I and Meiosis II) without an intervening S phase. The outcome is four haploid (n) daughter cells. Critically, Meiosis I is the reductional division — it separates homologous chromosome pairs, reducing ploidy from 2n to n. Meiosis II is equational — it separates sister chromatids, similar in mechanism to mitosis, yielding four n daughter cells.",
      },
      {
        type: "subheading",
        content: "Prophase I — The Longest and Most Complex Phase",
      },
      {
        type: "paragraph",
        content:
          "Prophase I of meiosis is far more elaborate than prophase of mitosis and is the stage at which genetic recombination occurs. It is divided into five sub-stages (leptotene, zygotene, pachytene, diplotene, diakinesis). In zygotene, homologous chromosomes begin to synapse (pair) along their entire length, held together by the synaptonemal complex, a zipper-like proteinaceous structure. In pachytene, fully synapsed bivalents (tetrads — each consisting of 4 chromatids) undergo crossing over: double-strand breaks (introduced by SPO11, a topoisomerase-related enzyme) are repaired using the homologous chromosome as a template, creating chiasmata — the physical sites of crossover. These chiasmata are visible in diplotene as the synaptonemal complex begins to disassemble.",
      },
      {
        type: "heading",
        content: "Sources of Genetic Variation in Meiosis",
      },
      {
        type: "list",
        content: "Meiosis generates genetic variation through two key mechanisms:",
        items: [
          "Independent Assortment (Meiosis I) — Homologous pairs orient randomly at the metaphase I plate. With 23 chromosome pairs in humans, this yields 2²³ (~8 million) possible chromosome combinations in gametes.",
          "Crossing Over (Prophase I) — Physical exchange of segments between non-sister chromatids of homologous chromosomes creates recombinant chromosomes with new combinations of alleles. Each crossover event further multiplies genetic diversity.",
        ],
      },
      {
        type: "heading",
        content: "Side-by-Side Comparison",
      },
      {
        type: "list",
        content: "Mitosis vs. Meiosis — Key Differences:",
        items: [
          "Number of divisions: Mitosis = 1 division → 2 cells. Meiosis = 2 divisions → 4 cells.",
          "Ploidy of daughter cells: Mitosis = 2n (diploid). Meiosis = n (haploid).",
          "Genetic identity: Mitosis = daughters are genetically identical to parent. Meiosis = daughters are genetically diverse.",
          "Synapsis of homologs: Absent in mitosis. Occurs in meiotic Prophase I via synaptonemal complex.",
          "Crossing over: Does not occur in mitosis (normally). Obligatory in Meiosis I; at least one crossover per bivalent.",
          "Centromere behaviour (Metaphase I vs Metaphase): Mitosis — sister chromatid centromeres face opposite poles. Meiosis I — homologous centromeres face opposite poles; sister chromatids co-segregate.",
          "Biological function: Mitosis = growth, repair, asexual reproduction. Meiosis = sexual reproduction; generation of gametes (sperm, eggs) or spores.",
        ],
      },
      {
        type: "callout",
        label: "Clinical Link",
        content:
          "Errors in meiotic chromosome segregation cause aneuploidy in gametes. If a gamete with an extra chromosome 21 fertilises a normal gamete, the resulting zygote has trisomy 21 — Down syndrome. Trisomy 13 (Patau), trisomy 18 (Edwards), and sex chromosome aneuploidies (Turner 45,X; Klinefelter 47,XXY) similarly arise from meiotic nondisjunction.",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: Mitosis produces 2 genetically identical diploid daughter cells for growth and repair; meiosis produces 4 genetically unique haploid cells for sexual reproduction. Meiosis I (reductional) separates homologs; Meiosis II (equational) separates sister chromatids. Genetic diversity in meiosis arises from independent assortment and crossing over during Prophase I. The synaptonemal complex and SPO11-mediated double-strand breaks are central to crossover formation.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Synapsis", definition: "The intimate pairing of homologous chromosomes during meiotic Prophase I, facilitated by the synaptonemal complex." },
          { term: "Chiasma", definition: "The X-shaped structure visible at the site of a crossover between non-sister chromatids of homologous chromosomes." },
          { term: "Independent Assortment", definition: "The random orientation of homologous pairs at Metaphase I, yielding 2ⁿ possible gamete chromosome combinations." },
          { term: "Nondisjunction", definition: "Failure of chromosomes or chromatids to separate properly during cell division, leading to aneuploidy in daughter cells." },
          { term: "Bivalent (Tetrad)", definition: "A structure formed during meiotic Prophase I consisting of two paired homologous chromosomes, each made of two sister chromatids (4 chromatids total)." },
        ],
      },
    ],
  },

  // ─── DNA Replication ────────────────────────────────────────
  "dna-replication": {
    slug: "dna-replication",
    sections: [
      {
        type: "paragraph",
        content:
          "DNA replication is the molecular process by which a cell duplicates its entire genome before division, ensuring that each daughter cell receives a complete and accurate copy of the genetic information. In all known organisms, DNA is replicated semi-conservatively: each new double helix consists of one parental strand and one newly synthesised strand. This was elegantly demonstrated by the Meselson-Stahl experiment (1958) using density-labelled ¹⁵N nitrogen. The molecular machinery that executes replication with remarkable speed and fidelity involves dozens of specialised proteins working in a coordinated complex at the replication fork.",
      },
      {
        type: "heading",
        content: "Origins of Replication",
      },
      {
        type: "paragraph",
        content:
          "Replication begins at defined chromosomal locations called origins of replication (ori). In E. coli, there is a single circular chromosome with one origin (oriC), where the Origin Recognition Complex (ORC) binds. Eukaryotes have linear chromosomes of far greater length and have thousands of origins, allowing replication to be completed within the cell cycle's S phase (several hours in mammals). All active origins fire bidirectionally: two replication forks travel in opposite directions away from each origin, creating a characteristic 'replication bubble' visible under electron microscopy.",
      },
      {
        type: "heading",
        content: "Unwinding the Helix: Helicase",
      },
      {
        type: "paragraph",
        content:
          "DNA helicase (DnaB in prokaryotes; MCM helicase complex in eukaryotes) is loaded at the origin and moves along the parental DNA, breaking hydrogen bonds between base pairs and unwinding the double helix at the rate of ~1,000 bp/second in bacteria. As helicase unwinds DNA ahead of the fork, it creates torsional stress — positive supercoiling — in the template ahead of the fork. Topoisomerases relieve this stress: Topoisomerase I creates single-strand breaks, allows rotation, and reseals; Topoisomerase II (DNA gyrase in bacteria) creates and reseals transient double-strand breaks, introducing negative supercoils to counteract the positive ones. Single-strand binding proteins (SSBPs) stabilise the unwound single-stranded template, preventing re-annealing and secondary structure formation.",
      },
      {
        type: "heading",
        content: "RNA Primers and Primase",
      },
      {
        type: "paragraph",
        content:
          "A fundamental constraint of all known DNA polymerases is that they can only extend an existing nucleotide chain; they cannot initiate de novo synthesis on a single-stranded template. To overcome this, primase (DnaG in prokaryotes; the primase subunit of Pol α in eukaryotes) synthesises short RNA primers — typically 10–12 nucleotides in prokaryotes and 8–10 nucleotides in eukaryotes — complementary to the template strand. These RNA primers provide a free 3'-OH group onto which DNA polymerase can begin adding deoxyribonucleotides.",
      },
      {
        type: "heading",
        content: "DNA Polymerase III: The Replication Engine",
      },
      {
        type: "paragraph",
        content:
          "In E. coli, the primary replicative polymerase is DNA Polymerase III (Pol III), a large multisubunit holoenzyme. It synthesises new DNA strands in the 5'→3' direction, using the 3'→5' parental strand as a template, catalysing the nucleophilic attack of the 3'-OH of the growing chain on the α-phosphate of the incoming dNTP, releasing pyrophosphate (PPi). Pol III achieves very high processivity (remaining attached to the template for thousands of nucleotides without dissociating) due to the β-clamp (or sliding clamp), a ring-shaped protein that encircles the template DNA and tethers the polymerase to it. Pol III also has intrinsic 3'→5' exonuclease proofreading activity, allowing it to excise misincorporated nucleotides immediately, reducing the error rate to approximately 1 in 10⁷.",
      },
      {
        type: "subheading",
        content: "Leading and Lagging Strands",
      },
      {
        type: "paragraph",
        content:
          "Because helicase unwinds the two antiparallel parental strands, and DNA polymerase can only synthesise in the 5'→3' direction, the two new strands are synthesised very differently. The leading strand is synthesised continuously in the same direction as fork movement, from a single primer. The lagging strand is synthesised discontinuously, in the direction opposite to fork movement. As helicase unwinds more template, primase periodically synthesises new RNA primers on the lagging strand template. DNA Pol III then extends each primer, creating discrete 100–2,000 nucleotide fragments called Okazaki fragments. Once synthesis of each fragment is complete, the RNA primer is removed and replaced: in E. coli, DNA Pol I uses its 5'→3' exonuclease activity to remove the RNA primer while simultaneously filling in the gap with DNA. Finally, DNA ligase seals the nick between adjacent Okazaki fragments by forming a phosphodiester bond.",
      },
      {
        type: "callout",
        label: "Key Insight",
        content:
          "The asymmetry between leading and lagging strand synthesis means the replication machinery faces a unique topological problem. The primosome (helicase + primase) must interact with Pol III on the lagging strand in a way that allows Pol III to repeatedly synthesise Okazaki fragments. The 'trombone model' proposes that the lagging strand loops out so Pol III can synthesise in the 5'→3' direction while still moving overall with the fork.",
      },
      {
        type: "heading",
        content: "The End Replication Problem and Telomeres",
      },
      {
        type: "paragraph",
        content:
          "In linear eukaryotic chromosomes, the removal of the RNA primer at the 5' end of the lagging strand leaves a gap that cannot be filled by any known DNA polymerase (because there is no upstream 3'-OH to extend). This means that linear chromosomes would shorten with every round of replication — the 'end replication problem'. Telomeres — repetitive non-coding sequences (TTAGGG in humans) at chromosome ends — provide a buffer of sequence that can be lost without losing genetic information. Telomerase, a specialised reverse transcriptase carrying its own RNA template, extends the 3' overhang of the parental strand, providing a template for lagging strand synthesis and restoring telomere length. Telomerase is highly active in germ cells and stem cells, less so in somatic cells. Progressive telomere shortening in somatic cells is associated with cellular ageing and senescence.",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: DNA replication is semi-conservative, bidirectional, and begins at defined origins. Helicase unwinds the double helix; SSBPs stabilise single-stranded regions; topoisomerases relieve torsional stress. Primase synthesises short RNA primers because DNA polymerase cannot initiate synthesis de novo. Pol III (prokaryotes) is the main replicative polymerase, extending primers in the 5'→3' direction with high processivity and 3'→5' proofreading. The leading strand is synthesised continuously; the lagging strand in Okazaki fragments. RNA primers are replaced by DNA and nicks sealed by ligase. In eukaryotes, telomerase counteracts end-replication shortening of linear chromosomes.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Semi-conservative replication", definition: "Each new DNA duplex consists of one original (parental) strand and one newly synthesised strand." },
          { term: "Okazaki fragment", definition: "Short DNA fragments (100–2,000 nt) synthesised discontinuously on the lagging strand template." },
          { term: "Processivity", definition: "The ability of a polymerase to remain bound to its template and carry out many successive polymerisation reactions before dissociating." },
          { term: "Telomerase", definition: "An enzyme (reverse transcriptase + RNA template) that extends the 3' telomeric overhang of linear chromosomes to counteract end-replication shortening." },
          { term: "β-clamp (Sliding Clamp)", definition: "A ring-shaped protein that encircles the DNA duplex and tethers DNA Pol III to the template, conferring high processivity." },
        ],
      },
    ],
  },

  // ─── Mendelian Genetics ─────────────────────────────────────
  "mendelian-genetics": {
    slug: "mendelian-genetics",
    sections: [
      {
        type: "paragraph",
        content:
          "Gregor Mendel's experiments with Pisum sativum (garden peas) in the 1860s laid the quantitative foundation of genetics. By tracking discrete, observable traits across multiple generations, Mendel deduced the existence of hereditary 'factors' (now called genes) and formulated two fundamental laws of inheritance. His work, largely ignored until 1900 when it was independently rediscovered by de Vries, Correns, and von Tschermak, provided the conceptual framework on which modern genetics is built.",
      },
      {
        type: "heading",
        content: "Why Peas? Mendel's Experimental Design",
      },
      {
        type: "paragraph",
        content:
          "Mendel chose garden peas for several critical reasons: they have a short generation time (~3 months); they can be easily self-fertilised or cross-fertilised under controlled conditions; and, crucially, they display sharply contrasting, discontinuous traits. Mendel studied seven traits, each with two contrasting forms: seed shape (round vs wrinkled), seed colour (yellow vs green), pod shape (inflated vs constricted), pod colour (green vs yellow), flower colour (purple vs white), flower position (axial vs terminal), and stem height (tall vs short). By studying large numbers of offspring and carefully counting and recording outcomes, Mendel could apply mathematical analysis to biology for the first time.",
      },
      {
        type: "heading",
        content: "Law of Segregation (First Law)",
      },
      {
        type: "paragraph",
        content:
          "When Mendel crossed true-breeding tall plants (TT) with true-breeding short plants (tt), all F₁ offspring were tall. He called tallness dominant (expressed when one or two copies are present) and shortness recessive (expressed only when two copies are present). When F₁ plants were self-fertilised, the F₂ generation showed both tall and short plants in a ratio of approximately 3:1. Mendel interpreted this by proposing that each organism carries two hereditary factors for each trait, one inherited from each parent. During gamete formation, these two factors separate (segregate) from each other so that each gamete carries only one factor. This is Mendel's First Law: the Law of Segregation.",
      },
      {
        type: "callout",
        label: "Chromosomal Basis",
        content:
          "Mendel's Law of Segregation has a direct physical basis in meiosis: the two alleles of a gene reside on homologous chromosomes. During Meiosis I (anaphase I), homologous chromosomes separate to opposite poles, so each gamete receives one allele. This was formally connected by Sutton and Boveri in 1902 (the Chromosomal Theory of Inheritance).",
      },
      {
        type: "heading",
        content: "Punnett Squares and Probability",
      },
      {
        type: "paragraph",
        content:
          "Reginald Crundall Punnett devised the Punnett square as a graphical tool to predict the outcomes of genetic crosses. For a monohybrid cross (one gene): the possible gametes of each parent are arranged along the top and side of the square; each inner cell shows the genotype produced by that combination of gametes. For a cross between two Tt heterozygotes: genotypes are 1 TT : 2 Tt : 1 tt (1:2:1 ratio); phenotypes are 3 tall : 1 short (3:1 ratio). The product rule (probability of two independent events both occurring = product of their individual probabilities) and the sum rule (probability of either of two mutually exclusive events = sum of their individual probabilities) are essential tools for solving genetics problems.",
      },
      {
        type: "heading",
        content: "Law of Independent Assortment (Second Law)",
      },
      {
        type: "paragraph",
        content:
          "In dihybrid crosses (two genes simultaneously), Mendel found that the two traits were inherited independently of each other. A cross between plants heterozygous for both seed shape (Rr) and seed colour (Yy) produced F₂ offspring in the 9:3:3:1 ratio: 9 Round Yellow : 3 Round Green : 3 Wrinkled Yellow : 1 Wrinkled Green. This ratio is predicted if alleles of one gene assort into gametes independently of alleles of another gene — the Law of Independent Assortment. The chromosomal basis is the random (independent) orientation of non-homologous chromosome pairs at the metaphase I plate during meiosis.",
      },
      {
        type: "callout",
        label: "Important Limitation",
        content:
          "Independent assortment applies only to genes on different (non-homologous) chromosomes. Genes located close together on the same chromosome tend to be inherited together (genetic linkage) and violate the 9:3:3:1 ratio. Morgan's work on Drosophila revealed linkage and defined the concept of the centimorgan (cM) as a map unit.",
      },
      {
        type: "heading",
        content: "Beyond Simple Dominance",
      },
      {
        type: "list",
        content: "Extensions to Mendelian genetics — phenomena that deviate from simple dominant/recessive patterns:",
        items: [
          "Incomplete dominance — Heterozygote shows an intermediate phenotype (e.g., red × white snapdragon flowers → pink F₁). Neither allele is fully dominant.",
          "Codominance — Both alleles are fully expressed in the heterozygote simultaneously (e.g., ABO blood group: IA/IB individuals have both A and B antigens — blood type AB).",
          "Multiple alleles — A gene may have more than two alleles in a population (e.g., the ABO gene has IA, IB, and i alleles), though any individual carries only two.",
          "Epistasis — One gene masks the phenotypic expression of another (non-allelic interaction). For example, in Labrador retrievers, the E locus epistatic to the B locus controls pigment deposition, altering the expected 9:3:3:1 ratio.",
          "Polygenic inheritance — Multiple genes contribute additively to a single trait, producing a continuous normal distribution of phenotypes (e.g., human height, skin colour).",
        ],
      },
      {
        type: "summary",
        content:
          "Key Takeaways: Mendel's Law of Segregation states that the two alleles of a gene separate during gamete formation, with each gamete receiving one allele. His Law of Independent Assortment states that alleles of different genes assort independently if the genes are on non-homologous chromosomes. These laws are explained mechanistically by meiosis. Punnett squares and probability rules predict genotypic and phenotypic ratios. Real inheritance is more complex: incomplete dominance, codominance, epistasis, and polygenic inheritance all represent extensions of Mendelian principles.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Allele", definition: "Alternative forms of a gene at a given locus on homologous chromosomes." },
          { term: "Heterozygous", definition: "Carrying two different alleles of a gene (e.g., Tt)." },
          { term: "Homozygous", definition: "Carrying two identical alleles of a gene (e.g., TT or tt)." },
          { term: "Epistasis", definition: "A form of gene interaction in which one gene (epistatic) masks the phenotypic expression of another gene (hypostatic)." },
          { term: "Codominance", definition: "A pattern in which both alleles in a heterozygote are fully and simultaneously expressed in the phenotype." },
        ],
      },
    ],
  },

  // ─── Photosynthesis ─────────────────────────────────────────
  "photosynthesis-light-reactions": {
    slug: "photosynthesis-light-reactions",
    sections: [
      {
        type: "paragraph",
        content:
          "Photosynthesis is the biophysical and biochemical process by which photoautotrophs — plants, algae, and cyanobacteria — convert the energy of electromagnetic radiation into chemical energy stored in glucose and other organic molecules. The overall equation — 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂ — conceals an extraordinary complexity of molecular machinery. Photosynthesis comprises two stages: the light-dependent reactions (occurring in the thylakoid membranes of chloroplasts), which capture light energy and produce ATP, NADPH, and O₂; and the light-independent Calvin cycle (occurring in the chloroplast stroma), which uses ATP and NADPH to fix CO₂ into sugar. This note focuses on the light-dependent reactions.",
      },
      {
        type: "heading",
        content: "Chloroplast Ultrastructure",
      },
      {
        type: "paragraph",
        content:
          "The site of the light reactions is the thylakoid membrane — an extensively folded internal membrane system within the chloroplast. Thylakoids are organised into stacked structures called grana (singular: granum), interconnected by unstacked lamellae (stroma lamellae). The thylakoid membrane encloses the thylakoid lumen, a narrow aqueous compartment. The light-harvesting complexes (LHCs) and photosynthetic reaction centres, along with the electron transport chain components, are all embedded in this membrane. The driving force for ATP synthesis is a proton gradient across the thylakoid membrane — high [H⁺] in the lumen relative to the stroma — generated during the light reactions.",
      },
      {
        type: "heading",
        content: "Photosystems: Light-Harvesting Antennae and Reaction Centres",
      },
      {
        type: "paragraph",
        content:
          "Photosystems are multiprotein complexes in the thylakoid membrane that absorb light and use the energy to drive electron transfer. Each photosystem has two components. The antenna complex (light-harvesting complex, LHC) consists of hundreds of chlorophyll a, chlorophyll b, and accessory pigment molecules (carotenoids, xanthophylls) that absorb photons and transfer the excitation energy by resonance energy transfer (Förster resonance energy transfer) to the reaction centre. The reaction centre contains a special pair of chlorophyll a molecules (P680 in PSII; P700 in PSI) that is directly involved in the primary photochemical event: light-driven excitation of a chlorophyll electron to a higher energy orbital, followed by electron transfer to a primary electron acceptor.",
      },
      {
        type: "heading",
        content: "The Z-Scheme: Linear Electron Flow",
      },
      {
        type: "paragraph",
        content:
          "The two photosystems operate in series in a pathway called the Z-scheme (named for its zigzag shape when plotted on an energy diagram). Electrons flow from water (the terminal electron donor) through PSII → plastoquinone (PQ) → cytochrome b₆f complex → plastocyanin (PC) → PSI → ferredoxin (Fd) → NADP⁺ reductase (FNR) → NADPH (the terminal electron acceptor). Each photosystem uses photon energy to boost electrons to a higher energy level at two separate points in the pathway.",
      },
      {
        type: "list",
        content: "Step-by-step Z-scheme:",
        items: [
          "Photosystem II (P680) — absorbs a photon, exciting P680 to P680*. The excited electron is transferred to the primary acceptor pheophytin, then to PQ. P680⁺ (a powerful oxidant) oxidises water via the oxygen-evolving complex (OEC), releasing O₂ and H⁺ into the thylakoid lumen: 2H₂O → O₂ + 4H⁺ + 4e⁻.",
          "Plastoquinone (PQ) — accepts 2 electrons + 2H⁺ from the stroma, becoming PQH₂ (plastoquinol). This is a mobile carrier that diffuses through the membrane to the cytochrome b₆f complex.",
          "Cytochrome b₆f complex — oxidises PQH₂, releasing H⁺ into the lumen (the Q-cycle amplifies proton pumping). Electrons pass to plastocyanin (a soluble copper protein in the lumen).",
          "Plastocyanin (PC) — carries electrons from cyt b₆f to PSI.",
          "Photosystem I (P700) — absorbs a second photon, exciting P700 to P700*. The excited electron passes through iron-sulphur clusters to ferredoxin (Fd).",
          "NADP⁺ reductase (FNR) — catalyses the transfer of two electrons from 2 Fd to NADP⁺ + H⁺ to form NADPH in the stroma.",
        ],
      },
      {
        type: "callout",
        label: "Key Insight",
        content:
          "The oxygen we breathe is an obligatory by-product of PSII's water-splitting chemistry — not from CO₂ fixation. The Mn₄CaO₅ cluster of the OEC cycles through five oxidation states (S₀–S₄); when it accumulates 4 oxidising equivalents (S₄), it extracts 4 electrons from 2H₂O, releasing O₂. This was proven by ¹⁸O labelling experiments.",
      },
      {
        type: "heading",
        content: "Photophosphorylation: Making ATP",
      },
      {
        type: "paragraph",
        content:
          "As electrons travel through the Z-scheme, protons (H⁺) accumulate in the thylakoid lumen from two sources: (1) water splitting at PSII releases H⁺ directly into the lumen; (2) PQH₂ releases H⁺ into the lumen via the cytochrome b₆f complex. Simultaneously, the reduction of NADP⁺ by FNR consumes H⁺ from the stroma. This creates a transmembrane proton gradient (ΔpH) and a charge gradient (Δψ), together constituting the proton motive force (pmf). H⁺ flows down this gradient back into the stroma through ATP synthase (CF₁F₀-ATPase), driving the rotation of the F₀ rotor and the conformational changes in the F₁ catalytic domain that synthesise ATP from ADP + Pi. This is non-cyclic (linear) photophosphorylation.",
      },
      {
        type: "subheading",
        content: "Cyclic Electron Flow",
      },
      {
        type: "paragraph",
        content:
          "When the cell requires extra ATP relative to NADPH, PSI can engage in cyclic electron flow: excited electrons from P700* are directed from Fd back to PQ (and then through cytochrome b₆f), bypassing FNR and NADPH production. This cyclic pathway still pumps H⁺ into the lumen via cytochrome b₆f, generating ATP without net NADPH production or O₂ evolution. The balance between linear and cyclic electron flow allows the chloroplast to tune its ATP:NADPH output ratio.",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: Light reactions occur in the thylakoid membrane. PSII splits water (releasing O₂ and H⁺), and PSI reduces NADP⁺ to NADPH. Electrons flow through the Z-scheme (PSII → PQ → cyt b₆f → PC → PSI → Fd → FNR → NADPH). Proton accumulation in the lumen drives ATP synthesis through ATP synthase (photophosphorylation). The products — ATP and NADPH — power the Calvin cycle in the stroma. Cyclic electron flow around PSI produces only ATP when the ATP:NADPH ratio must increase.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Photosystem", definition: "A multiprotein complex in the thylakoid membrane consisting of an antenna complex and a reaction centre; performs primary photochemistry." },
          { term: "Z-scheme", definition: "The pathway of linear electron flow from water to NADPH, driven by two photosystems working in series." },
          { term: "OEC (Oxygen-Evolving Complex)", definition: "A Mn₄CaO₅ cluster at the donor side of PSII that catalyses the four-electron oxidation of two water molecules, releasing O₂." },
          { term: "Proton motive force (pmf)", definition: "The electrochemical gradient across the thylakoid membrane (ΔpH + Δψ) that drives ATP synthesis through CF₁F₀-ATPase." },
          { term: "Cyclic electron flow", definition: "Electron recycling from Fd back to PQ around PSI, generating ATP but not NADPH or O₂." },
        ],
      },
    ],
  },

  // ─── Bacterial Cell Structure ────────────────────────────────
  "bacterial-cell-structure": {
    slug: "bacterial-cell-structure",
    sections: [
      {
        type: "paragraph",
        content:
          "Bacteria are prokaryotic microorganisms — they lack a membrane-bound nucleus and other membrane-bound organelles. Despite this apparent simplicity, their cellular architecture is exquisitely organised and adapted to their diverse ecological niches. Understanding bacterial cell structure is fundamental to microbiology, infectious disease, and pharmacology, because many antibiotic targets are components unique to bacterial cells.",
      },
      {
        type: "heading",
        content: "The Cell Envelope",
      },
      {
        type: "paragraph",
        content:
          "The bacterial cell envelope is the complex, multilayered structure surrounding the cytoplasm, comprising the plasma membrane, cell wall (peptidoglycan), and, in gram-negative bacteria, an outer membrane. It provides structural integrity, mediates environmental sensing, and governs permeability.",
      },
      {
        type: "subheading",
        content: "Plasma Membrane",
      },
      {
        type: "paragraph",
        content:
          "The bacterial plasma membrane is a phospholipid bilayer with embedded proteins, functionally similar to the eukaryotic plasma membrane but lacking cholesterol (though some bacteria, like Mycoplasma, incorporate sterols). In bacteria, the plasma membrane is the site of: electron transport chain and oxidative phosphorylation; chemiosmosis for ATP production; active transport; and secretion systems. Because bacteria lack mitochondria, the plasma membrane serves the metabolic roles of both the inner mitochondrial membrane and the eukaryotic plasma membrane.",
      },
      {
        type: "heading",
        content: "Peptidoglycan Cell Wall",
      },
      {
        type: "paragraph",
        content:
          "The bacterial cell wall is composed of peptidoglycan (murein) — a polymer of alternating N-acetylglucosamine (NAG) and N-acetylmuramic acid (NAM) sugars, cross-linked by short peptide side chains. This mesh-like polymer is unique to bacteria, making it an excellent antibiotic target. β-lactam antibiotics (penicillins, cephalosporins) and vancomycin inhibit peptidoglycan synthesis, causing cell lysis due to internal osmotic pressure. Lysozyme, present in tears and saliva, cleaves the β-1,4 glycosidic bond between NAG and NAM.",
      },
      {
        type: "heading",
        content: "Gram Staining: A Diagnostic Tool",
      },
      {
        type: "paragraph",
        content:
          "The Gram stain (1884) divides bacteria into two broad categories based on differences in their cell envelope architecture. In the Gram stain procedure: crystal violet (primary stain) is applied → iodine (mordant) fixes CV into complexes → decolouriser (acetone/ethanol) is applied → safranin (counterstain) is applied.",
      },
      {
        type: "list",
        content: "Gram-positive vs Gram-negative bacteria:",
        items: [
          "Gram-positive (e.g. Staphylococcus, Streptococcus, Bacillus) — thick peptidoglycan layer (20–80 nm); no outer membrane. Retain crystal violet after decolourisation → stain purple. Teichoic acids embedded in/anchored to peptidoglycan are unique to gram-positive bacteria.",
          "Gram-negative (e.g. E. coli, Salmonella, Pseudomonas) — thin peptidoglycan layer (2–7 nm) in the periplasmic space. Have an outer membrane containing lipopolysaccharide (LPS) and porins. Lose crystal violet on decolourisation → stain pink/red with safranin. LPS (endotoxin) triggers a strong immune response; septic shock in gram-negative infections is largely LPS-mediated.",
        ],
      },
      {
        type: "callout",
        label: "Clinical Relevance",
        content:
          "Antibiotic selection depends critically on Gram status. Many antibiotics target gram-positive bacteria (e.g., vancomycin) because the outer membrane of gram-negatives acts as an additional permeability barrier. MRSA (Methicillin-Resistant Staphylococcus aureus) is a gram-positive pathogen that acquires resistance by expressing an altered PBP2a (penicillin-binding protein) with low affinity for β-lactams.",
      },
      {
        type: "heading",
        content: "Surface Structures: Capsule, Flagella, and Pili",
      },
      {
        type: "list",
        content: "Key surface appendages:",
        items: [
          "Capsule — A polysaccharide (or polypeptide in B. anthracis) layer external to the cell wall. Inhibits phagocytosis by host immune cells; major virulence factor. Streptococcus pneumoniae is encapsulated — unencapsulated strains are avirulent.",
          "Flagella — Rotating protein filaments (made of flagellin) that propel bacteria through liquid media. Flagellar rotation (H-ring motor powered by the proton motive force) drives chemotaxis — movement towards attractants (sugars, amino acids) and away from repellents (toxins). Flagellin is sensed by Toll-like receptor 5 (TLR5) of the host innate immune system.",
          "Pili (Fimbriae) — Hair-like protein appendages that mediate attachment to surfaces and host cells. Type IV pili allow twitching motility. Sex pili (F-pili) mediate conjugation — horizontal gene transfer including plasmids carrying antibiotic resistance genes.",
        ],
      },
      {
        type: "heading",
        content: "Internal Structures: Nucleoid and Ribosomes",
      },
      {
        type: "paragraph",
        content:
          "The bacterial chromosome is a single, circular, double-stranded DNA molecule (~4.6 Mb in E. coli) that is negatively supercoiled and associated with DNA-binding proteins (HU, H-NS, Fis) forming the nucleoid — an irregularly shaped region of the cytoplasm. Bacteria may also carry one or more plasmids — small, circular, extrachromosomal DNA molecules that replicate independently and often carry genes for antibiotic resistance or toxin production. Bacterial ribosomes are 70S (composed of 30S and 50S subunits; distinct from eukaryotic 80S ribosomes) — the target of many clinically important antibiotics: aminoglycosides and tetracyclines target 30S; chloramphenicol, macrolides, and lincosamides target 50S.",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: Bacteria are prokaryotes lacking membrane-bound organelles. The cell envelope — plasma membrane, peptidoglycan cell wall, and (in gram-negatives) outer membrane — is a key target for antibiotics and immune recognition. Gram staining separates gram-positive (thick PG, no OM, purple) from gram-negative (thin PG, OM with LPS, pink) bacteria. Surface structures including capsule, flagella, and pili are major virulence determinants. Bacterial 70S ribosomes (30S + 50S) are distinct from eukaryotic 80S and are targeted by multiple antibiotic classes.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Peptidoglycan", definition: "A cross-linked polymer of NAG and NAM unique to bacteria that forms the cell wall, providing structural rigidity against osmotic pressure." },
          { term: "LPS (Lipopolysaccharide)", definition: "A major component of the outer leaflet of the gram-negative outer membrane; acts as an endotoxin triggering powerful immune responses." },
          { term: "Nucleoid", definition: "The region of the bacterial cytoplasm containing the compacted, supercoiled chromosomal DNA, without a surrounding nuclear membrane." },
          { term: "Plasmid", definition: "A small, circular, extrachromosomal DNA molecule in bacteria that replicates independently and often carries accessory genes such as antibiotic resistance." },
          { term: "Conjugation", definition: "Horizontal gene transfer between bacteria via direct cell-to-cell contact through the F-pilus and mating bridge." },
        ],
      },
    ],
  },

  // ─── Glycolysis ─────────────────────────────────────────────
  "glycolysis-pathway": {
    slug: "glycolysis-pathway",
    sections: [
      {
        type: "paragraph",
        content:
          "Glycolysis is the universal, oxygen-independent metabolic pathway by which cells catabolise glucose (a 6-carbon sugar) into two molecules of pyruvate (a 3-carbon compound), generating a net yield of 2 ATP and 2 NADH. It occurs in the cytoplasm (cytosol) of all organisms — from archaebacteria to mammals — and is therefore one of the most evolutionarily ancient metabolic pathways. In aerobic organisms, glycolysis feeds pyruvate into the mitochondria for complete oxidation via the pyruvate dehydrogenase complex, the TCA cycle, and oxidative phosphorylation. In anaerobic conditions, pyruvate is reduced to lactate (animals/bacteria) or ethanol + CO₂ (yeast/plants) to regenerate NAD⁺.",
      },
      {
        type: "heading",
        content: "Overview: Investment and Payoff Phases",
      },
      {
        type: "paragraph",
        content:
          "Glycolysis consists of 10 enzymatic steps, divided into two phases. The investment (preparatory) phase (steps 1–5) consumes 2 ATP to phosphorylate and split glucose (6C) into two 3-carbon molecules (glyceraldehyde-3-phosphate, G3P). The payoff (energy-generating) phase (steps 6–10) harvests chemical energy from the two G3P molecules, yielding 4 ATP and 2 NADH. The net yield is therefore 4 – 2 = 2 ATP and 2 NADH per glucose molecule.",
      },
      {
        type: "heading",
        content: "Investment Phase (Steps 1–5)",
      },
      {
        type: "list",
        content: "Step-by-step — Investment Phase:",
        items: [
          "Step 1 — Hexokinase: Glucose is phosphorylated to glucose-6-phosphate (G6P) using 1 ATP. Phosphorylation traps glucose inside the cell (charged molecules cannot cross membranes) and destabilises the ring. Hexokinase is inhibited by its product G6P (product inhibition).",
          "Step 2 — Phosphoglucose isomerase: G6P (aldose) is isomerised to fructose-6-phosphate (F6P) (ketose). This rearrangement is necessary for the phosphofructokinase reaction.",
          "Step 3 — Phosphofructokinase-1 (PFK-1): F6P is phosphorylated to fructose-1,6-bisphosphate (F1,6BP) using 1 ATP. PFK-1 is the key regulatory enzyme of glycolysis — the major committed step. Activated by AMP and ADP (signals low energy); inhibited by ATP and citrate (signals high energy and abundant TCA cycle intermediates).",
          "Step 4 — Aldolase: F1,6BP is cleaved into two 3-carbon molecules: dihydroxyacetone phosphate (DHAP) and glyceraldehyde-3-phosphate (G3P).",
          "Step 5 — Triosephosphate isomerase (TPI): DHAP is rapidly and reversibly isomerised to G3P. From this point, the payoff phase handles 2 G3P molecules (effectively doubling all subsequent yields).",
        ],
      },
      {
        type: "heading",
        content: "Payoff Phase (Steps 6–10)",
      },
      {
        type: "list",
        content: "Step-by-step — Payoff Phase (per G3P; ×2 total):",
        items: [
          "Step 6 — Glyceraldehyde-3-phosphate dehydrogenase (GAPDH): G3P is oxidised and phosphorylated to 1,3-bisphosphoglycerate (1,3-BPG), with NAD⁺ reduced to NADH. This is the energy-conserving oxidation step.",
          "Step 7 — Phosphoglycerate kinase: 1,3-BPG donates its acyl-phosphate to ADP, forming ATP and 3-phosphoglycerate (3PG). This is substrate-level phosphorylation — direct ATP generation without chemiosmosis.",
          "Step 8 — Phosphoglycerate mutase: 3PG is converted to 2-phosphoglycerate (2PG) by shifting the phosphate group from carbon 3 to carbon 2.",
          "Step 9 — Enolase: 2PG is dehydrated to phosphoenolpyruvate (PEP). PEP has a very high phosphate-transfer potential — higher than ATP — making it an excellent phosphate donor.",
          "Step 10 — Pyruvate kinase: PEP transfers its phosphate to ADP, forming ATP and pyruvate. This is the second substrate-level phosphorylation of the payoff phase. Pyruvate kinase is activated by F1,6BP (feedforward activation) and inhibited by ATP and alanine.",
        ],
      },
      {
        type: "callout",
        label: "Regulation Summary",
        content:
          "The three irreversible, heavily regulated steps of glycolysis are steps 1 (hexokinase), 3 (PFK-1), and 10 (pyruvate kinase). PFK-1 is the most important. The molecule fructose-2,6-bisphosphate (F2,6BP), produced by PFK-2 in response to insulin signalling, is the most potent allosteric activator of PFK-1 in the liver, coordinating glycolysis with hormonal status.",
      },
      {
        type: "heading",
        content: "Anaerobic Fate of Pyruvate",
      },
      {
        type: "paragraph",
        content:
          "Glycolysis can only proceed if NAD⁺ is continuously regenerated — the NADH produced in step 6 must be re-oxidised. In aerobic conditions, the mitochondrial electron transport chain (ETC) re-oxidises NADH. In anaerobic conditions (hypoxic muscle, yeast), fermentation reactions re-oxidise NADH: in mammalian muscle/erythrocytes, lactate dehydrogenase (LDH) reduces pyruvate to lactate, oxidising NADH → NAD⁺ (lactic acid fermentation); in yeast, pyruvate decarboxylase removes CO₂ to form acetaldehyde, then alcohol dehydrogenase reduces acetaldehyde to ethanol, oxidising NADH → NAD⁺ (alcoholic fermentation).",
      },
      {
        type: "callout",
        label: "The Warburg Effect",
        content:
          "Cancer cells preferentially use glycolysis (to lactate) even in the presence of oxygen — aerobic glycolysis or the Warburg effect. This appears counterintuitive (glycolysis yields only 2 ATP vs ~30 ATP from full oxidative phosphorylation) but provides cancer cells with biosynthetic precursors (e.g., ribose-5-phosphate from G6P via the PPP) and reduces mitochondrial ROS production. PET scans exploit this: ¹⁸F-deoxyglucose (FDG), taken up by the same transporters as glucose, is phosphorylated by hexokinase and trapped in glycolytically active (tumour) cells, which light up on the scan.",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: Glycolysis universally catabolises one glucose into two pyruvate molecules in 10 enzymatic steps in the cytosol. The investment phase (steps 1–5) consumes 2 ATP and splits the 6C glucose into two 3C molecules. The payoff phase (steps 6–10) generates 4 ATP (net: 2 ATP) and 2 NADH per glucose. PFK-1 (step 3) is the primary regulatory enzyme, controlled by energy charge and hormonal signals. In anaerobic conditions, fermentation regenerates NAD⁺ to sustain glycolysis.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Substrate-level phosphorylation", definition: "Direct synthesis of ATP by transfer of a phosphate group from a high-energy metabolic intermediate to ADP (e.g., steps 7 and 10 of glycolysis)." },
          { term: "PFK-1", definition: "Phosphofructokinase-1; the key regulatory (committed step) enzyme of glycolysis, catalysing the phosphorylation of F6P to F1,6BP." },
          { term: "Warburg Effect", definition: "The phenomenon in which cancer cells preferentially use aerobic glycolysis (glucose → lactate) even in the presence of oxygen." },
          { term: "Fermentation", definition: "Anaerobic metabolic processes that re-oxidise NADH to NAD⁺ without using the electron transport chain (e.g., lactic acid and alcoholic fermentation)." },
          { term: "Phosphoenolpyruvate (PEP)", definition: "A high-energy phosphorylated intermediate in step 9 of glycolysis; the phosphate donor for the pyruvate kinase reaction." },
        ],
      },
    ],
  },

  // ─── Natural Selection ──────────────────────────────────────
  "natural-selection-mechanisms": {
    slug: "natural-selection-mechanisms",
    sections: [
      {
        type: "paragraph",
        content:
          "Natural selection is the principal mechanism of evolutionary change proposed by Charles Darwin and Alfred Russel Wallace in 1858. It describes a deterministic process by which heritable traits that increase an organism's reproductive success (fitness) become more common in a population over generations, while traits that decrease fitness become rarer. Natural selection does not produce traits; rather, it acts on existing heritable variation in a population, selectively preserving advantageous variants. Its operation requires: heritable variation in a trait, differential survival or reproduction associated with that variation, and a sufficient number of generations.",
      },
      {
        type: "heading",
        content: "Fitness: The Currency of Natural Selection",
      },
      {
        type: "paragraph",
        content:
          "In evolutionary biology, fitness (w) is not strength or health in the colloquial sense — it is the relative reproductive success of a genotype, measured as the contribution of that genotype to the next generation's gene pool relative to other genotypes. Absolute fitness = number of offspring surviving to reproductive age. Relative fitness is scaled to the most fit genotype (w = 1.0). The selection coefficient (s) quantifies how much a given genotype's fitness is reduced relative to the fittest type (w = 1 – s).",
      },
      {
        type: "heading",
        content: "Types of Natural Selection",
      },
      {
        type: "list",
        content: "The three primary modes of natural selection on quantitative (continuously distributed) traits:",
        items: [
          "Directional Selection — Individuals at one extreme of the phenotypic distribution have greater fitness. Over time, the population mean shifts towards that extreme. Example: the evolution of antibiotic resistance in bacteria — cells with the highest resistance have the highest fitness and eventually dominate. The beak depth of Galápagos finches during droughts (selection for larger, deeper beaks to crack harder seeds) is a textbook natural example.",
          "Stabilising Selection — Individuals near the population mean have the highest fitness; extremes are selected against. This reduces variation without shifting the mean. Example: human birth weight — very low and very high birth weights are associated with higher infant mortality; intermediate weights have the lowest mortality. Stabilising selection is the most common type in stable environments and explains the conservation of many traits.",
          "Disruptive (Diversifying) Selection — Individuals at both extremes have higher fitness than those near the mean. This increases variation and can lead to bimodal distributions. Example: the African seedcracker finch (Pyrenestes ostrinus) has two distinct beak-size morphs — large-beaked birds efficiently crack hard seeds; small-beaked birds efficiently crack soft seeds; intermediate-beaked birds do poorly on both. Disruptive selection can eventually lead to speciation.",
        ],
      },
      {
        type: "heading",
        content: "Sexual Selection",
      },
      {
        type: "paragraph",
        content:
          "Darwin recognised that natural selection could act on traits related not to survival but to mating success — sexual selection. It occurs in two forms. Intrasexual selection (competition within one sex, usually males) favours traits that improve competitive ability for access to mates (e.g., antlers in deer, size in elephant seals). Intersexual selection (mate choice, usually female choice) favours traits that make individuals more attractive to potential mates (e.g., the peacock's elaborate tail). The 'good genes' hypothesis proposes that elaborate traits (honest signals) indicate genetic quality; the 'runaway selection' (Fisher's runaway) model proposes that female preference and male traits co-evolve even if the trait itself reduces survival.",
      },
      {
        type: "heading",
        content: "Adaptation: The Product of Natural Selection",
      },
      {
        type: "paragraph",
        content:
          "An adaptation is a heritable trait that increases the fitness of its bearers in a given environment. Adaptations arise through the accumulation of small mutational changes, each slightly increasing fitness, over many generations. Key examples include enzyme active-site specificity (biochemical adaptation), the vertebrate eye (complex morphological adaptation), camouflage colouration (ecological adaptation), and the sickle-cell heterozygote advantage in malaria-endemic regions (molecular adaptation).",
      },
      {
        type: "callout",
        label: "Sickle Cell — A Case Study in Balancing Selection",
        content:
          "The HbS allele causes sickle-cell anaemia in homozygotes (HbS/HbS — severe disease, reduced fitness) but confers protection against Plasmodium falciparum malaria in heterozygotes (HbA/HbS — sickle-cell trait, higher fitness in malaria-endemic areas). This is balancing selection (specifically overdominance/heterozygote advantage): neither allele is eliminated because the heterozygote is fitter than either homozygote. This explains the high frequency of HbS in sub-Saharan Africa, the Mediterranean, and South Asia — regions historically endemic for malaria.",
      },
      {
        type: "heading",
        content: "Other Agents of Evolution",
      },
      {
        type: "list",
        content: "Natural selection is not the only mechanism of evolutionary change:",
        items: [
          "Genetic drift — Random changes in allele frequencies due to chance sampling, especially in small populations. Can fix or eliminate alleles regardless of fitness. The bottleneck effect (population crash) and founder effect (small colonising group) are examples.",
          "Gene flow (migration) — Movement of alleles between populations, homogenising allele frequencies.",
          "Mutation — The ultimate source of all new genetic variation; by itself, mutation pressure is typically very weak as an evolutionary force.",
          "Non-random mating (sexual selection, assortative mating) — Alters genotype frequencies without changing allele frequencies (Hardy-Weinberg violation).",
        ],
      },
      {
        type: "summary",
        content:
          "Key Takeaways: Natural selection is the differential survival and reproduction of individuals due to heritable phenotypic differences. It requires heritable variation and differential fitness. Directional selection shifts the population mean; stabilising selection reduces variation around the mean; disruptive selection increases variation and may promote speciation. Sexual selection acts on mating success. Fitness is measured as relative reproductive success. Natural selection is one of several evolutionary mechanisms, alongside genetic drift, gene flow, and mutation.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Fitness (w)", definition: "The relative reproductive success of a genotype; the contribution of individuals with that genotype to the next generation's gene pool." },
          { term: "Adaptation", definition: "A heritable trait that increases the survival and reproductive success of its bearer in a particular environment." },
          { term: "Directional selection", definition: "Natural selection that favours one phenotypic extreme over the other, shifting the population mean in that direction." },
          { term: "Balancing selection", definition: "Selection that maintains multiple alleles in a population at stable frequencies, e.g., through heterozygote advantage (overdominance)." },
          { term: "Genetic drift", definition: "Random fluctuations in allele frequencies due to chance sampling events, especially significant in small populations." },
        ],
      },
    ],
  },

  // ─── Enzyme Kinetics ────────────────────────────────────────
  "enzyme-kinetics": {
    slug: "enzyme-kinetics",
    sections: [
      {
        type: "paragraph",
        content:
          "Enzymes are biological catalysts — predominantly proteins (plus ribozymes) — that accelerate the rate of chemical reactions by many orders of magnitude (10⁶–10¹² fold) without being consumed in the reaction. They do this by binding substrates in their active site, positioning them optimally, and stabilising the transition state of the reaction, thereby lowering the activation energy (ΔG‡). Enzyme kinetics is the quantitative study of enzyme reaction rates and how they are influenced by substrate concentration, temperature, pH, and inhibitors. The foundation of modern enzyme kinetics is the Michaelis-Menten model.",
      },
      {
        type: "heading",
        content: "The Michaelis-Menten Model",
      },
      {
        type: "paragraph",
        content:
          "Leonor Michaelis and Maud Menten (1913) proposed a simple kinetic scheme for enzyme-catalysed reactions: E + S ⇌ ES → E + P, where E = enzyme, S = substrate, ES = enzyme-substrate complex, P = product. At very low [S], most enzyme molecules are free (E); reaction velocity (v) is proportional to [S] (first-order kinetics). At very high [S], all enzyme molecules are saturated (as ES); v reaches its maximum (Vmax) and becomes independent of [S] (zero-order kinetics). This produces a characteristic hyperbolic curve when v is plotted against [S].",
      },
      {
        type: "paragraph",
        content:
          "The Michaelis-Menten equation: v = (Vmax × [S]) / (Km + [S]). Km (the Michaelis constant) is defined as the substrate concentration at which v = Vmax/2. It is an inverse measure of the enzyme's affinity for its substrate: a low Km means high affinity (enzyme is half-saturated at low [S]); a high Km means low affinity. Vmax = kcat × [E]total, where kcat (the catalytic constant, or turnover number) is the number of substrate molecules converted to product per enzyme molecule per second when the enzyme is saturated.",
      },
      {
        type: "callout",
        label: "Key Insight",
        content:
          "kcat/Km is the specificity constant — it measures catalytic efficiency when [S] << Km (i.e., when the enzyme is mostly free E). It is the second-order rate constant for the reaction of free enzyme with free substrate. The theoretical maximum for kcat/Km is diffusion-limited (~10⁸–10⁹ M⁻¹s⁻¹). Enzymes that approach this limit are called 'kinetically perfect' — examples include triose phosphate isomerase and carbonic anhydrase.",
      },
      {
        type: "heading",
        content: "The Lineweaver-Burk Double-Reciprocal Plot",
      },
      {
        type: "paragraph",
        content:
          "Taking the reciprocal of both sides of the Michaelis-Menten equation gives the Lineweaver-Burk equation: 1/v = (Km/Vmax)(1/[S]) + 1/Vmax. This is a linear equation (y = mx + c) when 1/v is plotted against 1/[S]: slope = Km/Vmax; y-intercept = 1/Vmax; x-intercept = -1/Km. The double-reciprocal plot allows graphical determination of kinetic parameters and, crucially, diagnostic identification of the type of enzyme inhibition from the pattern of line changes.",
      },
      {
        type: "heading",
        content: "Enzyme Inhibition",
      },
      {
        type: "list",
        content: "The four major types of reversible enzyme inhibition and their kinetic signatures:",
        items: [
          "Competitive inhibition — Inhibitor (I) resembles the substrate and competes for the active site. Km increases (apparent Km = Km(1 + [I]/Ki)); Vmax unchanged. On Lineweaver-Burk: lines converge on the y-axis (same y-intercept, different slopes). Effect overcome by high [S]. Example: methotrexate competitively inhibits dihydrofolate reductase (DHFR); statin drugs competitively inhibit HMG-CoA reductase.",
          "Uncompetitive inhibition — I binds only to the ES complex (not free E). Both apparent Km and Vmax decrease by the same factor (1 + [I]/Ki'). On Lineweaver-Burk: parallel lines (same slope, different intercepts).",
          "Non-competitive (mixed) inhibition — I binds to E or ES, at a site distinct from the active site (allosteric site). Km unchanged; Vmax decreases. On Lineweaver-Burk: lines intersect on the x-axis (same x-intercept, different slopes for pure non-competitive).",
          "Irreversible inhibition — I forms a covalent bond with a residue in the active site, permanently inactivating the enzyme. Examples: organophosphate pesticides/nerve agents (sarin, VX) irreversibly inhibit acetylcholinesterase by covalently phosphorylating a serine residue; aspirin irreversibly inhibits COX (cyclooxygenase) by acetylating an active-site serine.",
        ],
      },
      {
        type: "heading",
        content: "Allosteric Regulation and Sigmoidal Kinetics",
      },
      {
        type: "paragraph",
        content:
          "Many regulatory enzymes do not follow Michaelis-Menten kinetics but instead display sigmoidal (S-shaped) v vs [S] curves. This cooperativity arises when enzymes have multiple subunits and substrate binding to one subunit increases the affinity of others (positive cooperativity). The Hill equation is used: v = Vmax × [S]ⁿ / (K'ⁿ + [S]ⁿ), where n (the Hill coefficient) measures cooperativity (n > 1 = positive cooperativity; n < 1 = negative cooperativity; n = 1 = no cooperativity, Michaelis-Menten behaviour). The sigmoidal response creates a 'switch-like' response to substrate concentration, ideal for metabolic regulation. Hemoglobin (not an enzyme but instructive) shows cooperativity in O₂ binding (Hill n ≈ 2.8).",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: Enzymes lower activation energy by stabilising the transition state. The Michaelis-Menten model describes enzyme kinetics with two key parameters: Km (affinity indicator; [S] at half-Vmax) and Vmax (maximum rate at enzyme saturation). kcat/Km is the specificity constant (catalytic efficiency). The Lineweaver-Burk plot linearises the Michaelis-Menten equation, allowing graphical determination of Km, Vmax, and inhibitor type. Competitive inhibition raises Km; non-competitive inhibition lowers Vmax; uncompetitive inhibition lowers both. Allosteric enzymes display sigmoidal kinetics (cooperative binding).",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Km (Michaelis constant)", definition: "The substrate concentration at which reaction velocity equals Vmax/2; an inverse measure of enzyme-substrate affinity." },
          { term: "kcat (turnover number)", definition: "The number of substrate molecules an enzyme molecule converts to product per second when fully saturated." },
          { term: "Competitive inhibition", definition: "Inhibitor competes with substrate for the active site; increases apparent Km, leaves Vmax unchanged; effect reversed by high [S]." },
          { term: "Cooperativity", definition: "The phenomenon in which binding of a ligand to one subunit of a multi-subunit enzyme alters the affinity of remaining subunits for the same ligand." },
          { term: "Lineweaver-Burk plot", definition: "A double-reciprocal plot (1/v vs 1/[S]) used to linearise the Michaelis-Menten equation and graphically determine Km and Vmax." },
        ],
      },
    ],
  },

  // ─── Nervous System ─────────────────────────────────────────
  "nervous-system-overview": {
    slug: "nervous-system-overview",
    sections: [
      {
        type: "paragraph",
        content:
          "The nervous system is the body's principal control and communication network, integrating sensory input from the environment and internal organs, processing this information, and coordinating appropriate motor and physiological responses. In vertebrates, it is divided into the central nervous system (CNS — brain + spinal cord) and the peripheral nervous system (PNS — all neural tissue outside the CNS). The functional unit of the nervous system is the neuron, a highly specialised cell capable of generating and propagating electrical signals called action potentials over long distances with high fidelity and speed.",
      },
      {
        type: "heading",
        content: "Neuron Structure and Classification",
      },
      {
        type: "paragraph",
        content:
          "A typical neuron consists of: dendrites — short, branched extensions that receive synaptic input from other neurons or sensory stimuli; the cell body (soma) — contains the nucleus and metabolic machinery; and the axon — a long, slender projection that transmits action potentials from the soma to the axon terminals. Many axons are wrapped in a myelin sheath — layers of lipid-rich membrane produced by oligodendrocytes (CNS) or Schwann cells (PNS) — which acts as electrical insulation. The myelin sheath is interrupted at regular intervals by nodes of Ranvier, where voltage-gated Na⁺ channels are concentrated.",
      },
      {
        type: "list",
        content: "Functional classification of neurons:",
        items: [
          "Sensory (afferent) neurons — Carry signals from sensory receptors to the CNS.",
          "Motor (efferent) neurons — Carry signals from the CNS to effectors (muscles, glands).",
          "Interneurons — Located entirely within the CNS; integrate and process information between sensory and motor neurons. Constitute ~99% of all neurons in the human brain.",
        ],
      },
      {
        type: "heading",
        content: "Resting Membrane Potential",
      },
      {
        type: "paragraph",
        content:
          "At rest, the interior of a neuron is approximately -70 mV relative to the extracellular fluid — the resting membrane potential (RMP). This electrical potential arises from unequal distribution of ions across the membrane, maintained by: (1) the Na⁺/K⁺-ATPase pump (3 Na⁺ out, 2 K⁺ in per ATP) — directly contributes a small negative charge but mainly maintains the ion gradients; (2) differential membrane permeability — the resting membrane is ~50–100× more permeable to K⁺ than Na⁺, primarily through inward-rectifier K⁺ channels that are open at rest. K⁺ leaks out (following its concentration gradient, [K⁺]in >> [K⁺]out) until its outward diffusion is balanced by the electrical pull of the negative interior — this equilibrium is described by the Nernst equation (E_K ≈ -90 mV for K⁺).",
      },
      {
        type: "heading",
        content: "The Action Potential",
      },
      {
        type: "paragraph",
        content:
          "An action potential (AP) is a rapid, transient, all-or-nothing reversal of the membrane potential that propagates along the axon. It is triggered when the membrane is depolarised to the threshold (approximately -55 mV), which causes voltage-gated Na⁺ channels to open en masse.",
      },
      {
        type: "list",
        content: "Phases of the action potential:",
        items: [
          "Depolarisation — Voltage-gated Na⁺ channels open; Na⁺ rushes in (down its concentration and electrical gradient); membrane potential rapidly rises from -70 mV to +30 mV (reversal/overshoot).",
          "Repolarisation — Na⁺ channel inactivation gates close (inactivated state); simultaneously, voltage-gated K⁺ channels open, K⁺ rushes out; membrane repolarises rapidly back towards -70 mV.",
          "Hyperpolarisation (after-hyperpolarisation) — K⁺ channels close slowly; membrane transiently goes more negative than RMP (to -75 to -80 mV) before returning to -70 mV.",
          "Refractory period — During depolarisation and repolarisation, the inactivated Na⁺ channels cannot be re-opened (absolute refractory period), ensuring APs are unidirectional and limiting firing frequency. During hyperpolarisation (relative refractory period), a stronger-than-normal stimulus is needed.",
        ],
      },
      {
        type: "heading",
        content: "Saltatory Conduction and Myelination",
      },
      {
        type: "paragraph",
        content:
          "In unmyelinated axons, the AP propagates by sequential depolarisation of adjacent membrane patches — a slow, energy-intensive process. In myelinated axons, the AP 'jumps' from one node of Ranvier to the next — saltatory conduction ('saltatory' from the Latin saltare, to leap). Because current can only flow in/out at the nodes (where Na⁺ channels are concentrated), the impulse regenerates only at nodes, dramatically increasing conduction velocity (up to 120 m/s in large myelinated axons vs < 2 m/s in small unmyelinated fibres) and reducing energetic cost. Multiple sclerosis (MS) is an autoimmune demyelinating disease in which the immune system attacks the myelin sheath of CNS neurons, disrupting saltatory conduction and causing a wide range of neurological deficits.",
      },
      {
        type: "heading",
        content: "Synaptic Transmission",
      },
      {
        type: "paragraph",
        content:
          "Communication between neurons occurs at synapses. In chemical synapses (the most common type), the AP arrives at the pre-synaptic axon terminal and triggers opening of voltage-gated Ca²⁺ channels. Ca²⁺ influx initiates SNARE protein-mediated fusion of neurotransmitter-containing synaptic vesicles with the pre-synaptic membrane, releasing neurotransmitter molecules into the synaptic cleft. Neurotransmitters diffuse across the ~20 nm cleft and bind to specific receptors on the post-synaptic membrane. Ligand-gated ion channel receptors (ionotropic) produce fast responses: glutamate (excitatory) → AMPA/NMDA receptor → Na⁺/Ca²⁺ influx → depolarisation (EPSP); GABA (inhibitory) → GABA_A receptor → Cl⁻ influx → hyperpolarisation (IPSP). G-protein-coupled receptors (metabotropic) produce slower, longer-lasting modulatory effects via second messengers.",
      },
      {
        type: "callout",
        label: "Clinical Link",
        content:
          "Many drugs and toxins target synaptic transmission. SSRIs (e.g., fluoxetine) block serotonin reuptake transporters, increasing synaptic serotonin availability (antidepressant). Tetanus toxin (TeNT) cleaves SNARE proteins (VAMP/synaptobrevin) in inhibitory interneurons of the spinal cord, blocking GABA/glycine release → spastic paralysis. Botulinum toxin (BoNT) cleaves SNAP-25/synaptobrevin in motor neuron terminals, blocking acetylcholine release → flaccid paralysis.",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: The nervous system consists of the CNS (brain + spinal cord) and PNS. Neurons have dendrites (input), soma (integration), and axon (output). The resting membrane potential (-70 mV) is maintained by the Na⁺/K⁺ pump and K⁺ leak channels. Action potentials are all-or-nothing, threshold-triggered events involving sequential Na⁺ channel opening, inactivation, and K⁺ channel opening. Myelination enables rapid saltatory conduction. Chemical synapses use neurotransmitters (glutamate, GABA, ACh, serotonin) to transmit signals between neurons via ionotropic or metabotropic receptors.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Resting membrane potential", definition: "The stable negative electrical potential (~-70 mV) across the plasma membrane of a resting neuron, maintained by ion gradients and selective permeability." },
          { term: "Action potential", definition: "An all-or-nothing, self-propagating reversal of membrane potential in a neuron, triggered by depolarisation to threshold and involving voltage-gated Na⁺ and K⁺ channels." },
          { term: "Saltatory conduction", definition: "The rapid propagation of action potentials in myelinated axons by jumping from node to node of Ranvier." },
          { term: "EPSP", definition: "Excitatory Post-Synaptic Potential — a graded depolarisation of the post-synaptic membrane caused by excitatory neurotransmitters (e.g., glutamate)." },
          { term: "Refractory period", definition: "The period after an action potential during which a neuron cannot fire again (absolute) or requires a greater-than-threshold stimulus (relative)." },
        ],
      },
    ],
  },

  // ─── CRISPR-Cas9 ────────────────────────────────────────────
  "crispr-cas9-mechanism": {
    slug: "crispr-cas9-mechanism",
    sections: [
      {
        type: "paragraph",
        content:
          "CRISPR-Cas9 is a revolutionary genome-editing technology, adapted from a natural bacterial adaptive immune system, that allows scientists to make precise, targeted changes to the DNA of virtually any organism. The 2020 Nobel Prize in Chemistry was awarded to Jennifer Doudna and Emmanuelle Charpentier for its development. CRISPR (Clustered Regularly Interspaced Short Palindromic Repeats) refers to repeated DNA sequences in bacterial genomes, separated by spacer sequences derived from viral DNA — a molecular memory of past infections. Cas9 (CRISPR-associated protein 9) is an endonuclease that uses the CRISPR system to cleave viral DNA matching the spacer sequences.",
      },
      {
        type: "heading",
        content: "Mechanism of Action",
      },
      {
        type: "paragraph",
        content:
          "In the engineered CRISPR-Cas9 system used for gene editing: (1) A single guide RNA (sgRNA) — a chimeric fusion of the crRNA (CRISPR RNA, which contains the target-complementary sequence) and tracrRNA (trans-activating crRNA, which recruits Cas9) — is designed to match the target DNA sequence. (2) The sgRNA forms a complex with Cas9. (3) The Cas9-sgRNA complex scans the genome, searching for a Protospacer Adjacent Motif (PAM) — a specific short DNA sequence (5'-NGG-3' for the commonly used SpCas9 from Streptococcus pyogenes). The PAM is required for Cas9 to unwind the DNA duplex and check for sgRNA complementarity. (4) If the 20-nucleotide protospacer sequence adjacent to the PAM is complementary to the sgRNA, Cas9 undergoes a conformational change, activating its two nuclease domains — RuvC (cleaves the non-template/non-complementary strand) and HNH (cleaves the template/complementary strand). (5) Both strands are cut, generating a blunt-ended double-strand break (DSB) 3 bp upstream of the PAM.",
      },
      {
        type: "callout",
        label: "Key Insight — PAM Requirement",
        content:
          "The PAM sequence (NGG for SpCas9) is essential for two reasons: it triggers Cas9 activation, and because the PAM is not part of the spacer sequence in the bacterial CRISPR array, it prevents Cas9 from cutting the bacterium's own CRISPR array. Engineered variants (e.g., SpRY-Cas9) have been developed with relaxed PAM requirements, expanding targetable sites.",
      },
      {
        type: "heading",
        content: "DNA Repair After DSB: HDR vs NHEJ",
      },
      {
        type: "paragraph",
        content:
          "Once Cas9 creates a DSB, the cell's own DNA repair machinery takes over. The editing outcome depends on which repair pathway is engaged.",
      },
      {
        type: "list",
        content: "The two principal DSB repair pathways and their gene-editing outcomes:",
        items: [
          "Non-Homologous End Joining (NHEJ) — The dominant DSB repair pathway in somatic cells. It ligates the two broken ends directly, without requiring a repair template. NHEJ is error-prone: it frequently introduces small insertions or deletions (indels) at the cut site. These frameshift mutations disrupt the open reading frame, typically causing loss-of-function of the targeted gene. This is used intentionally for gene knockouts.",
          "Homology-Directed Repair (HDR) — A high-fidelity pathway that uses a homologous DNA template to repair the break. If an exogenous repair template (donor DNA) is provided alongside the Cas9-sgRNA, the cell can incorporate the desired sequence change. This allows precise edits: gene corrections, insertions of new sequences, or introduction of specific mutations. HDR is much less efficient than NHEJ in most cell types and primarily occurs in S/G2 phase of the cell cycle.",
        ],
      },
      {
        type: "heading",
        content: "Advanced CRISPR Technologies",
      },
      {
        type: "list",
        content: "Next-generation CRISPR tools derived from the original system:",
        items: [
          "Base Editing (BE) — Uses a catalytically impaired Cas9 ('nickase' or dead Cas9) fused to a deaminase enzyme. Cytosine base editors (CBEs) convert C→T (via C→U→T after replication); Adenine base editors (ABEs) convert A→G. Base editing makes precise single-nucleotide changes without creating DSBs or requiring a repair template.",
          "Prime Editing — Uses Cas9 nickase fused to a reverse transcriptase. The pegRNA (prime editing guide RNA) contains both the targeting sequence and the desired edit as an RNA template. The reverse transcriptase uses this template to directly write the new sequence into the genome. Prime editing can make all 12 types of point mutations and small indels with greater precision and less off-target activity than HDR.",
          "CRISPRa / CRISPRi — dCas9 (dead Cas9, catalytically inactive) fused to transcriptional activators (CRISPRa) or repressors (CRISPRi) can be targeted to gene promoters to activate or repress gene expression without altering the DNA sequence — an epigenomic tool.",
          "CRISPR screens — Genome-wide libraries of sgRNAs (>100,000 unique guides) delivered to cells allow high-throughput functional genomics — identifying which genes are essential for a given phenotype (cancer drug resistance, viral infection, etc.).",
        ],
      },
      {
        type: "heading",
        content: "Therapeutic Applications and Ethical Considerations",
      },
      {
        type: "paragraph",
        content:
          "CRISPR-based therapies are in clinical trials for haematological diseases: Casgevy (exa-cel, developed by Vertex/CRISPR Therapeutics) was the first CRISPR therapy approved by the FDA (December 2023) for sickle cell disease and transfusion-dependent beta-thalassemia — it disrupts the BCL11A enhancer in HSCs, reactivating foetal haemoglobin (HbF) to compensate. Off-target editing (Cas9 cleaving unintended genomic sites) and delivery challenges (systemic delivery via LNPs, AAV, or ex vivo editing) remain active areas of research.",
      },
      {
        type: "callout",
        label: "Ethical Note",
        content:
          "In 2018, He Jiankui announced the birth of the first gene-edited human babies, in whom he had used CRISPR to disrupt the CCR5 gene (an HIV co-receptor) in embryos. This was widely condemned as premature, ethically unjustifiable, and medically irresponsible — germline editing affects all cells and is heritable. He Jiankui was convicted of illegal medical practice. International commissions have called for a moratorium on heritable human genome editing until safety and governance frameworks are established.",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: CRISPR-Cas9 creates targeted DSBs in DNA by using a sgRNA to direct Cas9 to a complementary protospacer sequence adjacent to a PAM (NGG for SpCas9). DSBs repaired by NHEJ generate indels (gene knockouts); DSBs repaired by HDR using a donor template allow precise sequence changes. Advanced tools include base editors (single-base changes, no DSB), prime editors (all edits without DSB), CRISPRa/i (transcriptional control), and genome-wide screens. Casgevy is the first approved CRISPR therapy (2023) for haemoglobinopathies.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "sgRNA (single guide RNA)", definition: "A chimeric RNA combining crRNA (target-matching sequence) and tracrRNA (Cas9-recruiting scaffold), used to direct Cas9 to a specific genomic locus." },
          { term: "PAM (Protospacer Adjacent Motif)", definition: "A short DNA sequence (5'-NGG-3' for SpCas9) required adjacent to the target site for Cas9 binding and DNA cleavage." },
          { term: "NHEJ", definition: "Non-Homologous End Joining — error-prone DSB repair that frequently creates indels; used for gene knockout." },
          { term: "HDR", definition: "Homology-Directed Repair — high-fidelity DSB repair using a homologous template; used for precise sequence insertions or corrections." },
          { term: "Base editing", definition: "CRISPR-based precise single-nucleotide conversion (C→T or A→G) without creating double-strand breaks, using dCas9 fused to a deaminase." },
        ],
      },
    ],
  },

  // ─── Ecosystem Energy Flow ──────────────────────────────────
  "ecosystem-energy-flow": {
    slug: "ecosystem-energy-flow",
    sections: [
      {
        type: "paragraph",
        content:
          "An ecosystem is a dynamic complex of living organisms (biotic components) interacting with each other and with their non-living environment (abiotic components — sunlight, water, nutrients, temperature) as a functional unit. Energy and matter cycle through ecosystems in distinct ways: energy flows unidirectionally (from sun → producers → consumers → decomposers, with losses as heat at each step), while matter is recycled in biogeochemical cycles. Understanding energy flow through trophic levels is fundamental to ecology, conservation biology, and sustainable agriculture.",
      },
      {
        type: "heading",
        content: "Primary Productivity",
      },
      {
        type: "paragraph",
        content:
          "The entry point of energy into most ecosystems is primary production — the synthesis of organic compounds from CO₂ and inorganic matter by autotrophs (producers) using solar energy (photoautotrophs) or chemical energy (chemoautotrophs). Gross Primary Productivity (GPP) is the total rate of photosynthesis in an ecosystem (all energy fixed by producers). Net Primary Productivity (NPP) is GPP minus the energy used by producers in their own cellular respiration (R): NPP = GPP – R. NPP represents the organic matter available to primary consumers. It is typically measured in g C m⁻² yr⁻¹ or kJ m⁻² yr⁻¹. Tropical rainforests and estuaries have the highest NPP globally; open oceans and deserts have the lowest.",
      },
      {
        type: "heading",
        content: "Trophic Levels",
      },
      {
        type: "paragraph",
        content:
          "Organisms within an ecosystem are assigned to trophic levels based on their feeding relationships. Each trophic level represents a step in the transfer of energy through the ecosystem.",
      },
      {
        type: "list",
        content: "Trophic levels and examples:",
        items: [
          "Level 1 — Producers (autotrophs): Plants, algae, cyanobacteria, chemolithoautotrophs. Example: oak trees, phytoplankton, marsh grasses.",
          "Level 2 — Primary consumers (herbivores): Eat producers directly. Example: caterpillars, zooplankton, rabbits, cows.",
          "Level 3 — Secondary consumers: Eat primary consumers. Example: frogs (eating insects), small fish (eating zooplankton), snakes (eating mice).",
          "Level 4 — Tertiary consumers: Eat secondary consumers. Example: hawks, large predatory fish, lions.",
          "Level 5 — Apex predators: Top of the food chain; not preyed upon by other organisms. Example: orcas, great white sharks, tigers.",
          "Decomposers / Detritivores (not a numbered trophic level): Bacteria, fungi, detritivores (earthworms, millipedes) break down dead organic matter at all trophic levels, releasing nutrients back into the abiotic environment.",
        ],
      },
      {
        type: "heading",
        content: "The 10% Rule: Energy Transfer Efficiency",
      },
      {
        type: "paragraph",
        content:
          "A foundational principle of ecosystem ecology is that only approximately 10% of the energy stored in one trophic level is transferred to and incorporated into the biomass of the next trophic level. The remaining ~90% is lost as metabolic heat (through cellular respiration by the organisms in that trophic level), as feces (not assimilated), and in chemical energy of organisms that die without being consumed. This is encapsulated by Lindeman's efficiency (or ecological efficiency).",
      },
      {
        type: "callout",
        label: "Numerical Example",
        content:
          "If a grassland ecosystem fixes 10,000 kJ m⁻² yr⁻¹ of solar energy (NPP): Level 1 (producers): 10,000 kJ → Level 2 (herbivores): ~1,000 kJ → Level 3 (secondary consumers): ~100 kJ → Level 4 (tertiary consumers): ~10 kJ. This explains why food chains rarely exceed 4–5 trophic levels — there is too little energy remaining to sustain another level. It also explains why a vegetarian diet is more energetically efficient: eating plants delivers ~10× more energy than eating an equivalent mass of meat.",
      },
      {
        type: "heading",
        content: "Food Chains, Food Webs, and Trophic Cascades",
      },
      {
        type: "paragraph",
        content:
          "A food chain is a linear sequence of feeding relationships. In reality, most organisms feed at multiple trophic levels and are eaten by multiple predators, creating a complex food web — a more realistic representation of trophic interactions. The removal or addition of a keystone species — a species that has a disproportionate effect on its ecosystem relative to its biomass — can cause a trophic cascade: a chain of indirect effects propagating through multiple trophic levels. The reintroduction of wolves to Yellowstone National Park (1995) is a celebrated example: wolves reduced elk browsing pressure on willows and aspens; this allowed riverine vegetation to recover, stabilising stream banks and improving habitat for beavers, fish, and songbirds — a behavioural trophic cascade.",
      },
      {
        type: "heading",
        content: "Ecological Pyramids",
      },
      {
        type: "list",
        content: "Three types of ecological pyramid represent trophic structure:",
        items: [
          "Pyramid of energy — Always widest at the base; always upright (except in extreme cases). Shows energy flow per unit area per unit time through trophic levels. The most fundamental and informative pyramid.",
          "Pyramid of biomass — Shows standing crop biomass at each trophic level (g m⁻²). Usually upright (more plant biomass than herbivore biomass). Can be inverted in aquatic systems where phytoplankton (producers) have very high turnover rates and low standing biomass relative to zooplankton.",
          "Pyramid of numbers — Shows the number of individual organisms at each trophic level. Can be inverted (e.g., many insects feeding on a single large tree) or irregular.",
        ],
      },
      {
        type: "summary",
        content:
          "Key Takeaways: Energy flows unidirectionally through ecosystems from producers to consumers to decomposers, with ~90% lost as heat at each trophic level (10% rule). NPP = GPP – respiration and represents energy available to primary consumers. Trophic cascades show the indirect effects of keystone predator addition/removal on lower trophic levels. Ecological pyramids (energy, biomass, numbers) visualise trophic structure. Decomposers return nutrients to abiotic reservoirs, completing nutrient cycles.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Net Primary Productivity (NPP)", definition: "The rate of organic matter accumulation by producers after subtracting their own respiratory losses; energy available to primary consumers." },
          { term: "Trophic level", definition: "A feeding level in a food chain; all organisms that obtain energy in the same number of steps from primary producers." },
          { term: "Ecological efficiency (~10% rule)", definition: "The approximate percentage of energy at one trophic level that is transferred to and incorporated into the next trophic level (~10%)." },
          { term: "Keystone species", definition: "A species with a disproportionately large effect on its ecosystem relative to its abundance, often a top predator." },
          { term: "Trophic cascade", definition: "Indirect effects on lower trophic levels caused by changes in the abundance of a top predator, propagating down through the food web." },
        ],
      },
    ],
  },

  // ─── Sequence Alignment & BLAST ─────────────────────────────
  "sequence-alignment-blast": {
    slug: "sequence-alignment-blast",
    sections: [
      {
        type: "paragraph",
        content:
          "Sequence alignment is a cornerstone computational method of bioinformatics, used to compare biological sequences (DNA, RNA, protein) to infer evolutionary relationships, identify conserved functional regions, and annotate novel sequences. The fundamental premise is that similar sequences are likely to be homologous — descended from a common ancestral sequence — and therefore may share similar structure or function. BLAST (Basic Local Alignment Search Tool) is the most widely used bioinformatics tool in the world, performing fast heuristic local alignment searches against large biological databases to find sequences similar to a query.",
      },
      {
        type: "heading",
        content: "Global vs Local Alignment",
      },
      {
        type: "paragraph",
        content:
          "Two fundamentally different alignment strategies exist. Global alignment attempts to align sequences across their entire lengths, from end to end — appropriate for comparing closely related sequences of similar length (e.g., the same gene from different species). The Needleman-Wunsch algorithm (1970) is the classic dynamic programming algorithm for optimal global alignment. Local alignment identifies the best-matching subsequences within two sequences, ignoring poorly matching flanking regions — appropriate for finding conserved domains within otherwise divergent sequences (e.g., identifying the kinase domain in a novel protein). The Smith-Waterman algorithm (1981) is the gold-standard for optimal local alignment.",
      },
      {
        type: "heading",
        content: "Scoring Matrices: Quantifying Similarity",
      },
      {
        type: "paragraph",
        content:
          "Alignments require a quantitative scoring system to evaluate the quality of matches and mismatches. For nucleotide sequences, a simple match/mismatch matrix is often used. For protein sequences, more sophisticated substitution matrices are needed because amino acids differ in their physicochemical properties and their likelihood of being substituted for one another during evolution.",
      },
      {
        type: "list",
        content: "Major protein substitution matrices:",
        items: [
          "PAM matrices (Point Accepted Mutations) — Developed by Margaret Dayhoff (1978). PAM1 models 1% divergence; PAM250 models ~20% sequence identity (distantly related proteins). Based on closely related protein pairs.",
          "BLOSUM matrices (BLOcks SUbstitution Matrix) — Developed by Henikoff & Henikoff (1992) from ungapped alignments of conserved sequence blocks. BLOSUM62 (built from sequences with ≤62% identity) is the standard default in BLAST and is most appropriate for moderately divergent sequences; BLOSUM80 for closely related; BLOSUM45 for more distant.",
          "Gap penalties — Insertions/deletions (indels) require gap penalties in the alignment score. Affine gap penalties (gap-open penalty + gap-extension penalty per residue) are standard.",
        ],
      },
      {
        type: "heading",
        content: "BLAST: Algorithm and Variants",
      },
      {
        type: "paragraph",
        content:
          "BLAST sacrifices the guaranteed optimality of Smith-Waterman for speed through a heuristic approach: (1) Query the sequence is divided into 'words' (k-mers) of length k (typically k=3 for proteins, k=11 for DNA). (2) Neighbourhood word generation — for protein BLAST, all words with score above a threshold T (using the substitution matrix) are also collected; this generates a 'neighbourhood' of similar words. (3) Database scanning — the database is scanned for exact matches to these words — these are 'seeds' or 'hits'. (4) Extension — each high-scoring segment pair (HSP) seed is extended in both directions without gaps until the score drops by more than a threshold X. (5) Evaluation — extended HSPs are evaluated for statistical significance using the E-value.",
      },
      {
        type: "subheading",
        content: "E-value: Statistical Significance",
      },
      {
        type: "paragraph",
        content:
          "The E-value (expect value) represents the number of alignments with a score equal to or better than the observed alignment that would be expected by chance when searching a database of the given size. An E-value of 0.001 means you expect ~0.001 false positives (random alignments this good) in a database search. E-values < 10⁻⁵ are conventionally considered statistically significant; E < 10⁻¹⁰ indicates high confidence. E-values increase with database size and decrease with query length and bit score. The related p-value is the probability that a single random alignment has a score ≥ the observed score.",
      },
      {
        type: "list",
        content: "BLAST variants for different query/database type combinations:",
        items: [
          "BLASTn — Nucleotide query vs nucleotide database. Used for similarity searching in genomic sequences.",
          "BLASTp — Protein query vs protein database. Most sensitive for finding homologous proteins.",
          "BLASTx — Nucleotide query (translated in 6 reading frames) vs protein database. Useful for annotating novel nucleotide sequences.",
          "tBLASTn — Protein query vs translated nucleotide database. Identifies proteins encoded in genomic/EST databases.",
          "tBLASTx — Translated nucleotide query vs translated nucleotide database. Computationally intensive; finds distantly related coding sequences.",
          "PSI-BLAST — Position-Specific Iterated BLAST. Iteratively builds a position-specific scoring matrix (PSSM) from initial BLAST hits, allowing detection of distantly related sequences not found in a single BLASTp search.",
        ],
      },
      {
        type: "heading",
        content: "Multiple Sequence Alignment",
      },
      {
        type: "paragraph",
        content:
          "Multiple sequence alignment (MSA) simultaneously aligns three or more sequences, revealing conserved positions (likely functionally or structurally critical) and variable positions (likely tolerant of substitution). MSA is the foundation for phylogenetic analysis, conserved domain identification, and structural prediction. Key MSA tools include Clustal Omega (progressive alignment), MUSCLE, and MAFFT. Progressive algorithms build the alignment by first aligning the most similar sequences and then adding progressively more divergent sequences according to a guide tree. MAFFT and MUSCLE are generally faster and more accurate for large datasets than ClustalW.",
      },
      {
        type: "summary",
        content:
          "Key Takeaways: Sequence alignment compares biological sequences to identify similarity, evolutionary relationships, and conserved regions. Global alignment (Needleman-Wunsch) spans full sequence lengths; local alignment (Smith-Waterman) finds the best-matching subregions. BLAST is a fast heuristic local alignment tool that finds sequences in databases similar to a query, using word-based seeding and ungapped extension. E-values measure statistical significance of alignments (lower = more significant). BLOSUM62 is the standard protein substitution matrix for BLAST. PSI-BLAST iteratively builds a PSSM for detecting distant homologs. Multiple sequence alignment simultaneously aligns ≥3 sequences to identify conserved positions.",
      },
      {
        type: "keyterms",
        terms: [
          { term: "Homology", definition: "Similarity due to common evolutionary ancestry, as inferred from sequence or structural similarity." },
          { term: "E-value", definition: "The expected number of alignments with a score ≥ the observed score that would occur by chance in a database of the given size; lower values = greater significance." },
          { term: "BLOSUM62", definition: "The standard protein substitution matrix for BLAST, derived from conserved blocks in protein sequences sharing ≤62% identity." },
          { term: "PSI-BLAST", definition: "Position-Specific Iterated BLAST; an iterative BLAST algorithm that builds a PSSM from each round of hits to detect distantly related sequences." },
          { term: "HSP (High-scoring Segment Pair)", definition: "A pair of subsequences (one from the query, one from the database) that align with a high similarity score in BLAST." },
        ],
      },
    ],
  },
};

// Helper function to get content for a note
export function getNoteContent(slug: string): NoteContent | null {
  return NOTE_CONTENT[slug] ?? null;
}
