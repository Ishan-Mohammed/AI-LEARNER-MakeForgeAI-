export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface KeyConcept {
  id: string;
  term: string;
  definition: string;
}

export interface RevisionCard {
  id: string;
  title: string;
  bullets: string[];
}

export interface ForgeResponse {
  flashcards: Flashcard[];
  keyConcepts: KeyConcept[];
  revisionCards: RevisionCard[];
}
