// Aggregates every topic in the order of the master sheet.
import { dataStructures as sorting } from "./sortingData";
import { dataStructures as arrays } from "./arraysData";
import { dataStructures as matrix } from "./matrixData";
import { dataStructures as hashing } from "./hashingData";
import { dataStructures as binarySearch } from "./binarySearchData";
import { dataStructures as strings } from "./stringsData";
import { dataStructures as recursion } from "./recursionData";
import { dataStructures as linkedList } from "./linkedListData";
import { dataStructures as bitManipulation } from "./bitManipulationData";
import { dataStructures as greedy } from "./greedyData";
import { dataStructures as slidingWindow } from "./slidingWindowData";
import { dataStructures as stackQueue } from "./stackQueueData";
import { dataStructures as binaryTrees } from "./binaryTreesData";
import { dataStructures as bst } from "./bstData";
import { dataStructures as heaps } from "./heapsData";
import { dataStructures as graphs } from "./graphsData";
import { dataStructures as dynamicProgramming } from "./dynamicProgrammingData";
import { dataStructures as tries } from "./triesData";
import { dataStructures as advancedStrings } from "./advancedStringsData";
import { dataStructures as math } from "./mathData";

export const dataStructures = {
  ...sorting,
  ...arrays,
  ...matrix,
  ...hashing,
  ...binarySearch,
  ...strings,
  ...recursion,
  ...linkedList,
  ...bitManipulation,
  ...greedy,
  ...slidingWindow,
  ...stackQueue,
  ...binaryTrees,
  ...bst,
  ...heaps,
  ...graphs,
  ...dynamicProgramming,
  ...tries,
  ...advancedStrings,
  ...math,
};

// Old question ids (before the master-sheet rewrite) -> new ids, used to migrate saved progress.
export const idMigrations = {
  "preorder-recursive": 144,
  "preorder-iterative": 144,
  "inorder-recursive": 94,
  "inorder-iterative": 94,
  "postorder-recursive": 145,
  "postorder-iterative-2stack": 145,
  "postorder-iterative-1stack": 145,
  "level-order": 102,
  "height-of-tree": 104,
  "balanced-tree": 110,
  "diameter": 543,
  "max-path-sum": 124,
  "same-tree": 100,
  "zigzag-traversal": 103,
  "boundary-traversal": "boundary-traversal",
  "vertical-view": 987,
  "top-view": "top-view-of-bt",
  "bottom-view": "bottom-view-of-bt",
  "right-side-view": 199,
  "symmetrical-tree": 101,
  "root-to-node-path": 257,
  "lowest-common-ancestor": 236,
  "max-width-tree": 662,
  "children-sum-property": "children-sum-property-in-binary-tree",
  "nodes-at-distance-k": 863,
  "burn-tree": 2385,
  "count-nodes-complete-tree": 222,
  "construct-from-preorder-inorder": 105,
  "construct-from-postorder-inorder": 106,
  "serialize-deserialize": 297,
  "flatten-to-linked-list": 114
};
