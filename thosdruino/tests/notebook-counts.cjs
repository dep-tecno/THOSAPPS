// Expected current catalogue. Historical notebook sizes and saved indices
// stay in the individual migration fixtures.
const guided=291, cards=52, challenges=cards*2;
module.exports={
  guided,cards,challenges,activities:guided+challenges,
  partsLabel:n=>n+'/'+guided+' parts',
  challengesLabel:n=>n+'/'+challenges+' reptes'
};
