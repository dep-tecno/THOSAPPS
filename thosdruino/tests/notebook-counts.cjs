// Expected current catalogue. Historical notebook sizes and saved indices
// stay in the individual migration fixtures.
const guided=253, cards=43, challenges=cards*2;
module.exports={
  guided,cards,challenges,activities:guided+challenges,
  partsLabel:n=>n+' de '+guided+' parts superades',
  challengesLabel:n=>n+' de '+challenges+' reptes superats'
};
