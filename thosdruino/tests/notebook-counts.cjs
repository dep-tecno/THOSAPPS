// Expected current catalogue. Historical notebook sizes and saved indices
// stay in the individual migration fixtures.
const guided=223, cards=37, challenges=cards*2;
module.exports={
  guided,cards,challenges,activities:guided+challenges,
  partsLabel:n=>n+' de '+guided+' parts superades',
  challengesLabel:n=>n+' de '+challenges+' reptes superats'
};
