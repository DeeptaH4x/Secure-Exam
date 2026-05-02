export type ExamQuestionSeed = { id: string; text: string; options: string[]; correct: number };

/** 30 demo MCQs — Software Engineering Design Principles */
export const softwareEngineeringDesignQuestions: ExamQuestionSeed[] = [
  { id: 'sed1', text: 'The Single Responsibility Principle (SRP) states that a class should have:', options: ['Many reasons to change', 'One reason to change', 'No public methods', 'Only static methods'], correct: 1 },
  { id: 'sed2', text: 'Open/Closed Principle (OCP) encourages systems to be open for extension but:', options: ['Open for modification everywhere', 'Closed for modification', 'Closed for testing', 'Open only for inheritance'], correct: 1 },
  { id: 'sed3', text: 'Liskov Substitution Principle (LSP) requires that subtypes must be substitutable for:', options: ['Their interfaces only', 'Their base types without breaking behavior', 'Any unrelated type', 'Only abstract classes'], correct: 1 },
  { id: 'sed4', text: 'Interface Segregation Principle (ISP) prefers:', options: ['One fat interface for all clients', 'Many small, role-specific interfaces', 'No interfaces', 'Only marker interfaces'], correct: 1 },
  { id: 'sed5', text: 'Dependency Inversion Principle (DIP) directs high-level modules to depend on:', options: ['Concrete low-level classes', 'Abstractions, not concretions', 'Databases directly', 'The UI layer'], correct: 1 },
  { id: 'sed6', text: 'DRY stands for “Don’t Repeat Yourself” and aims to reduce:', options: ['Documentation', 'Duplication of knowledge', 'Unit tests', 'Comments'], correct: 1 },
  { id: 'sed7', text: 'KISS principle recommends:', options: ['Maximum complexity', 'Keeping designs as simple as possible', 'Avoiding all libraries', 'No design patterns'], correct: 1 },
  { id: 'sed8', text: 'YAGNI means you should not add functionality until:', options: ['The project ends', 'It is actually needed', 'Marketing asks', 'You have spare time'], correct: 1 },
  { id: 'sed9', text: 'High cohesion within a module means its elements are:', options: ['Unrelated', 'Strongly related and focused', 'Spread across files randomly', 'Always in separate packages'], correct: 1 },
  { id: 'sed10', text: 'Low coupling between modules means they:', options: ['Depend heavily on each other’s internals', 'Depend minimally on each other', 'Must share one database', 'Cannot communicate'], correct: 1 },
  { id: 'sed11', text: 'The Strategy pattern is used to:', options: ['Store data in a strategy table', 'Encapsulate interchangeable algorithms', 'Force single algorithm use', 'Replace all if-statements with loops'], correct: 1 },
  { id: 'sed12', text: 'The Observer pattern defines a one-to-many dependency so that when one object changes:', options: ['Nothing happens', 'Dependents are notified automatically', 'The program crashes', 'Only the UI updates'], correct: 1 },
  { id: 'sed13', text: 'Factory Method pattern encapsulates:', options: ['Database connections only', 'Object creation and lets subclasses decide which class to instantiate', 'HTTP requests', 'Logging'], correct: 1 },
  { id: 'sed14', text: 'Adapter pattern is primarily used to:', options: ['Speed up sorting', 'Convert one interface into another clients expect', 'Adapt screen sizes', 'Compress files'], correct: 1 },
  { id: 'sed15', text: 'Decorator pattern allows behavior to be added to individual objects:', options: ['Only at compile time', 'Dynamically at runtime', 'Never', 'Only via inheritance'], correct: 1 },
  { id: 'sed16', text: 'Facade pattern provides:', options: ['A simplified interface to a complex subsystem', 'A new database schema', 'UI animations', 'Encryption only'], correct: 0 },
  { id: 'sed17', text: 'In GRASP, “Information Expert” assigns responsibility to the class that:', options: ['Has the most methods', 'Has the information needed to fulfill it', 'Is the largest', 'Is in the UI'], correct: 1 },
  { id: 'sed18', text: 'Law of Demeter (“don’t talk to strangers”) limits:', options: ['Number of classes', 'How many objects one object should know about directly', 'Line length', 'Test coverage'], correct: 1 },
  { id: 'sed19', text: 'Layered architecture typically organizes software into:', options: ['Random folders', 'Horizontal layers with defined responsibilities', 'One giant file', 'Only microservices'], correct: 1 },
  { id: 'sed20', text: 'Microkernel architecture separates a minimal core from:', options: ['All user data', 'Optional features plugged in as separate modules', 'The network stack', 'Documentation'], correct: 1 },
  { id: 'sed21', text: 'In MVC, the View is responsible for:', options: ['Business rules and persistence', 'Presenting data to the user', 'Database indexing', 'DNS resolution'], correct: 1 },
  { id: 'sed22', text: 'Anti-pattern “God Object” describes a class that:', options: ['Is immutable', 'Knows or does too much', 'Has no state', 'Follows SRP perfectly'], correct: 1 },
  { id: 'sed23', text: 'Refactoring is the process of changing code structure:', options: ['To add features only', 'Without changing external behavior', 'To break tests', 'Only before release'], correct: 1 },
  { id: 'sed24', text: 'Technical debt metaphor refers to:', options: ['Free hardware upgrades', 'Shortcuts that may cost more later to fix', 'Open-source licenses', 'Cloud billing'], correct: 1 },
  { id: 'sed25', text: 'A bounded context in Domain-Driven Design is:', options: ['A UI border', 'A linguistic and model boundary within a domain', 'A database table limit', 'A CPU cache'], correct: 1 },
  { id: 'sed26', text: 'Ubiquitous language in DDD should be:', options: ['Only in code comments', 'Shared between developers and domain experts', 'Written in Latin', 'Avoided'], correct: 1 },
  { id: 'sed27', text: 'Composition over inheritance favors:', options: ['Deep inheritance trees always', 'Assembling behavior from smaller parts', 'Copy-paste reuse', 'Global variables'], correct: 1 },
  { id: 'sed28', text: 'Defensive copying is used to:', options: ['Prevent aliasing bugs from shared mutable references', 'Make code slower on purpose', 'Encrypt fields', 'Remove null checks'], correct: 0 },
  { id: 'sed29', text: 'Separation of Concerns splits a program into:', options: ['One concern only', 'Distinct sections addressing separate concerns', 'Random modules', 'Only front-end and back-end'], correct: 1 },
  { id: 'sed30', text: 'Tell, Don’t Ask encourages:', options: ['Asking objects for all their data then deciding outside', 'Objects to perform operations based on their own state', 'Removing all getters', 'No methods'], correct: 1 },
];

export const DEMO_SOFTWARE_ENGINEERING_EXAM_ID = 'demo-se-design';

export function buildSoftwareEngineeringDesignExam() {
  return {
    id: DEMO_SOFTWARE_ENGINEERING_EXAM_ID,
    title: 'Software Engineering Design Principles',
    duration: 90,
    status: 'upcoming' as const,
    questions: softwareEngineeringDesignQuestions,
    scheduledStart: new Date(Date.now() + 86400000),
    scheduledEnd: new Date(Date.now() + 90000000),
  };
}
