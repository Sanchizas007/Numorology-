/* NUMEN · interpretation texts (English). Same structure as content.js (Russian). */
(window.NumenContent = window.NumenContent || {}).en = (() => {
  // [title, description, keywords, question for yourself, shadow side]
  const meanings = {
    0: ['Empty position', 'There are no values to calculate for the selected group of letters.', ['No value'], 'Check how the name is spelled.', 'This is not a personality trait.'],
    1: ['Pioneer', 'Initiative, independence and the ability to start from zero. A symbol of the first step and of your own direction.', ['Will', 'Freedom', 'Beginning'], 'Which decision can you make on your own?', 'Too much independence can get in the way of cooperation.'],
    2: ['Diplomat', 'Sensitivity to people, a drive for balance and the ability to hear different sides.', ['Harmony', 'Partnership', 'Intuition'], 'Where should you listen more closely to another person?', 'The need for agreement can make it hard to defend your boundaries.'],
    3: ['Creator', 'Self-expression, play, imagination and the joy of communication. A symbol of a free creative impulse.', ['Creativity', 'Speech', 'Curiosity'], 'Which idea have you long wanted to express?', 'A multitude of ideas sometimes keeps you from finishing what you started.'],
    4: ['Architect', 'Structure, patience and practical support. A symbol of the foundation on which a lasting future can be built.', ['System', 'Discipline', 'Foundation'], 'What small thing could you put in order today?', 'Familiar order can sometimes become too rigid.'],
    5: ['Explorer', 'Movement, change and openness to new impressions. A symbol of room for experiment.', ['Change', 'Freedom', 'Experience'], 'What new experience would you like to try?', 'Chasing novelty can distract from what matters.'],
    6: ['Guardian', 'Care, responsibility, beauty and the search for balance between yourself and those close to you.', ['Care', 'Home', 'Balance'], 'How can you support someone without forgetting yourself?', 'Care does not require taking everything on yourself.'],
    7: ['Observer', 'Depth, reflection and an interest in hidden meanings. A symbol of the silence in which your own answers are born.', ['Depth', 'Analysis', 'Wisdom'], 'Which question deserves unhurried time?', 'Solitude does not have to turn into isolation.'],
    8: ['Alchemist', 'Organising resources, ambition and turning ideas into reality. A symbol of responsibility for power and choice.', ['Resources', 'Action', 'Result'], 'Which project deserves your energy?', 'Not every value can be measured in achievements.'],
    9: ['Sage', 'Compassion, completion and a wide view of the world. A symbol of the ability to let go of what has run its course.', ['Meaning', 'Completion', 'Generosity'], 'What is it time to finish to free up space?', 'The wish to help everyone can be exhausting.'],
    11: ['Channel', 'A master number linked in numerology to intuition, inspiration and receptivity to ideas.', ['Insight', 'Inspiration', 'Light'], 'Which thought do you want to explore more deeply?', 'Receptivity needs rest and support.'],
    22: ['Master Builder', 'A master number that joins a grand vision with the ability to realise it through consistent action.', ['Vision', 'Practice', 'Scale'], 'What will be the first real step toward a big vision?', 'High expectations must not take away the right to make mistakes.'],
    33: ['Mentor', 'A master number symbolising compassion, support and the passing on of experience to others.', ['Compassion', 'Support', 'Purpose'], 'What useful thing can you pass on to someone else?', 'Helping others should not require giving up your own needs.']
  };

  /* ───────── Psychomatrix: 9 cells × 5 levels (0, 1, 2, 3, 4+ digits) ───────── */
  const cells = {
    1: { name: 'Character & will', tiers: [
      'Will is not innate: you are gentle and readily accept other people\'s decisions. The quality grows through practice — small independent decisions every day.',
      'Will is hidden and shows in flashes. You want to stand your ground but lack persistence — a clear goal helps.',
      'A flexible character: you can insist on your way without breaking relationships. A good basis for negotiation.',
      'A strong character and a clear will. You can lead and hold your course when others doubt.',
      'A very powerful will that borders on domineering. Make sure firmness does not turn into pressure on those close to you.'] },
    2: { name: 'Energy', tiers: [
      'Your own energy reserve is modest: you react keenly to other people\'s moods and tire quickly in noise. Routine and quiet protect you.',
      'You do not have enough energy for everything at once — work in bursts and remember to recharge.',
      'Even, sufficient energy. There is enough strength for both work and people.',
      'A strong personal field: others recharge near you, and your presence is noticed.',
      'Energy in abundance, looking for an outlet. Sport, creativity and movement help to channel it.'] },
    3: { name: 'Cognition & precision', tiers: [
      'You are not drawn to pedantry: images and impressions interest you more than tables. External systems make it easier to keep order.',
      'You are curious, but precision is not your strong suit. Checklists and a calendar help.',
      'Good analytical ability and sense of order; you can bring things to a tidy result.',
      'A pronounced bent for science and system; you like to understand the details.',
      'Pedantry and perfectionism stronger than normal — allow yourself "good enough".'] },
    4: { name: 'Health', tiers: [
      'The health reserve is small, but it grows especially well with routine: sleep, movement and prevention pay off many times over.',
      'The body is sensitive to loads — regularity and a moderate pace matter.',
      'Health is generally stable and keeps even with a sensible lifestyle.',
      'A sturdy constitution and a good ability to recover.',
      'A very resilient body; the main thing is not to mistake endurance for an endless resource.'] },
    5: { name: 'Intuition & logic', tiers: [
      'Intuition does not lie on the surface: you learn from experience and check against facts — fewer illusions, more footing.',
      'Hints are rare and quiet. Listen to them and write down coincidences.',
      'Developed intuition that works hand in hand with logic: you often sense the right decision in advance.',
      'Strong instinct and an analytical mind; you notice what others miss.',
      'Very sharp sensitivity to subtext; it is important to tell intuition from anxiety.'] },
    6: { name: 'Work & craftsmanship', tiers: [
      'Monotonous manual work is not your element: work with ideas and people is stronger.',
      'You can make things with your hands but dislike routine — choose varied tasks.',
      'You like to make things for real and see the result: a craftsman\'s sense is developed.',
      'A master of your trade: persistence and a taste for quality bear visible fruit.',
      'Workaholism is a risk zone: learn to stop and rest.'] },
    7: { name: 'Luck & protection', tiers: [
      'Luck does not come by itself: you rely on preparation and work, but every result is truly your own.',
      'Luck comes in episodes; it helps to be ready and to notice windows of opportunity.',
      'A favourable run of circumstances happens more often than average.',
      'Noticeable good fortune: the right people and opportunities appear on time.',
      'The sense of being protected is strong, but so is the responsibility to use luck wisely.'] },
    8: { name: 'Duty & responsibility', tiers: [
      'A sense of duty is not "built in": you choose responsibility consciously, not out of obligation.',
      'Responsibility shows in your close circle; larger commitments need an inner motive.',
      'A developed sense of duty: people can rely on you and you keep your word.',
      'Strong responsibility and a sense of justice; you often take on care for others.',
      'Duty almost turns into self-sacrifice — do not forget your own boundaries.'] },
    9: { name: 'Memory & mind', tiers: [
      'Memory is not your main support: notes, associations and repetition help. And it can be trained.',
      'Memorising is selective: what is emotionally significant sticks.',
      'Reliable memory and the ability to grasp the essence quickly.',
      'Excellent memory and a clear mind; study and gathering knowledge come easily.',
      'Phenomenal receptivity; watch out for information overload.'] }
  };

  const lines = {
    cols: [
      { name: 'Purposefulness', cells: [1, 2, 3], what: 'The ability to set a goal and pursue it: will, energy, interest in the work.' },
      { name: 'Family & home', cells: [4, 5, 6], what: 'Attitude to home, health and craft: how much comfort, care and hands-on work matter to you.' },
      { name: 'Stability', cells: [7, 8, 9], what: 'Habits and steadiness: luck, sense of duty and memory add up to reliability.' }],
    rows: [
      { name: 'Self-esteem', cells: [1, 4, 7], what: 'How you feel your own worth: character, health and the sense of luck.' },
      { name: 'Finance & resources', cells: [2, 5, 8], what: 'The ability to earn and manage: energy, intuition and responsibility.' },
      { name: 'Talent', cells: [3, 6, 9], what: 'Potential for mastery: curiosity, diligence and memory.' }],
    diags: [
      { name: 'Spirituality', cells: [1, 5, 9], what: 'A pull toward meaning, self-knowledge and inner growth.' },
      { name: 'Temperament', cells: [3, 5, 7], what: 'Emotional intensity and reactivity: how vividly you live through events.' }]
  };
  const lineBands = ['not manifested', 'weakly expressed', 'balanced', 'strongly expressed', 'very strong'];
  const lineBand = s => (s <= 0 ? 0 : s <= 2 ? 1 : s <= 4 ? 2 : s <= 6 ? 3 : 4);

  const karmicDebts = {
    13: ['Debt 13/4 · Work', 'Tradition links this number to a search for shortcuts. The lesson is patience: steady work without detours leads to a lasting result.'],
    14: ['Debt 14/5 · Moderation', 'A lesson in moderation: freedom without limits leads to excess. Learn to choose what is truly worth your time and not to scatter yourself.'],
    16: ['Debt 16/7 · Humility', 'A lesson in humility: plans built on pride fall apart. Through loss and silence comes support in inner values rather than in status.'],
    19: ['Debt 19/1 · Self-reliance', 'A lesson in independence without egoism: learn to ask for help, not to abuse strength and not to stand apart from people.']
  };
  const challenges = ['A choice with no hints: set your own direction without dissolving in possibilities.', 'Relying on yourself: trusting your own voice.', 'Boundaries and sensitivity: not taking everything too close to heart.', 'Self-expression: not scattering yourself and not drowning yourself out with criticism.', 'Discipline and patience: not running from routine.', 'Freedom and responsibility: not chasing novelty for its own sake.', 'Care without perfectionism: not trying to fix everyone.', 'Trust and openness: not withdrawing into isolation.', 'Money and power: a balance of strength and value.'];
  const lessons = { 1: 'act independently', 2: 'feel and cooperate', 3: 'express yourself and enjoy', 4: 'build system and discipline', 5: 'accept change', 6: 'care and take responsibility', 7: 'trust your inner voice', 8: 'manage resources and power', 9: 'be compassionate and complete things' };

  const year = {
    1: ['Year of the start', 'The beginning of a new nine-year cycle. A good time to launch what you have been putting off: a project, a habit, a change of role. The decisions of this year set the tone for the next nine.', ['Launch something new', 'Make yourself known', 'Decide for yourself'], ['Waiting for others\' approval', 'Delaying without a reason']],
    2: ['Year of patience', 'A time of alliances, waiting and attention to detail. Results ripen quietly: cooperation matters more than pressure.', ['Build relationships', 'Listen and agree', 'Finish the details'], ['Pushing and rushing', 'Deciding alone']],
    3: ['Year of expression', 'More communication, creativity and joy. A good time to show yourself, study, speak and write.', ['Create and share', 'Widen your circle', 'Allow yourself lightness'], ['Spreading yourself thin', 'Spending without counting']],
    4: ['Year of foundations', 'Work, order, system. It looks dull but is the most reliable year for building: finances, health, housing.', ['Build a system', 'Work consistently', 'Strengthen health and finances'], ['Cutting corners', 'Working without rest']],
    5: ['Year of change', 'Movement, travel, unexpected turns. A good time to try new things and free yourself from the unnecessary.', ['Try new things', 'Change your surroundings, travel', 'Respond flexibly'], ['Tearing everything up for freedom', 'Taking impulsive risks']],
    6: ['Year of care', 'Home, family, relationships and responsibility. A time to set up daily life, beauty and support for those close to you.', ['Tend to home and family', 'Arrange your space', 'Agree on boundaries'], ['Taking on everything', 'Waiting for gratitude']],
    7: ['Year of silence', 'Analysis, study, inner work. External events slow down, but clarity grows.', ['Study and explore', 'Leave time for yourself', 'Revisit your goals'], ['Forcing results', 'Closing off from people']],
    8: ['Year of power', 'Money, status, results. A year of managing resources and being recognised for merit — it demands clarity and honesty.', ['Set big goals', 'Work with money and people', 'Take responsibility'], ['Pressuring people', 'Forgetting to rest']],
    9: ['Year of completion', 'The results of the cycle: saying goodbye to the unnecessary, forgiveness, taking stock. Make room for a new start a year from now.', ['Finish what you began', 'Let go of what is outdated', 'Do good without keeping score'], ['Starting something big and new', 'Clinging to the past']]
  };
  const month = ['', 'A month of initiative: take on something new and be more visible.', 'A month of fine work: reach agreements and finish the details.', 'A month of communication: more people, ideas and creativity.', 'A month of order: close loose ends and strengthen the base.', 'A month of movement: changes, trips, unexpected offers.', 'A month of home and loved ones: care, daily life, relationships.', 'A month of silence: analysis, study, a pause before the next step.', 'A month of results: money, negotiations, organisation.', 'A month of conclusions: complete, let go, give thanks.'];
  const day = ['', 'A day to start: begin, call, propose.', 'A day of soft power: listen and agree.', 'A day of expression: communicate, write, play with ideas.', 'A day of support: do what requires precision.', 'A day of movement: change your route, try something new.', 'A day of care: loved ones, home, beauty.', 'A day of silence: think, study, be alone for a while.', 'A day of business: money, deadlines, decisions.', 'A day of completion: finish, forgive, give.'];
  const dayKinds = {
    start: ['Days of starting', 'Good for beginnings, introductions and bold proposals.', '1 · 3 · 5'],
    build: ['Days of support', 'For when you need precision, discipline and business decisions.', '4 · 8'],
    bond: ['Days of bonds', 'Conversations, care, reconciliations and agreements.', '2 · 6'],
    quiet: ['Days of silence', 'For thinking, studying, finishing things and recovering.', '7 · 9']
  };

  const compat = {
    1: ['initiative and courage', 'freedom and respect for their decisions', 'pressure and stubbornness'],
    2: ['sensitivity and the ability to listen', 'warmth and clear appreciation', 'touchiness and dependence on mood'],
    3: ['lightness, humour and inspiration', 'attention and lively conversation', 'scatteredness and superficiality'],
    4: ['reliability and order', 'stability and clear agreements', 'rigidity and attachment to the familiar'],
    5: ['movement and fresh impressions', 'space and variety', 'inconstancy and avoidance of commitment'],
    6: ['care and comfort', 'reciprocity and gratitude', 'over-protectiveness and guilt'],
    7: ['depth and an honest outlook', 'quiet and personal space', 'closedness and coolness'],
    8: ['support, direction and resources', 'recognition of merit and respect for strength', 'control and work in place of closeness'],
    9: ['generosity and breadth of view', 'meaning and a shared cause', 'idealisation and dissolving into others']
  };
  const groups = ['Mind & freedom · 1 5 7', 'Form & support · 2 4 8', 'Feeling & creativity · 3 6 9'];
  const groupRelation = (a, b) => {
    if (a === b) return 'You belong to the same group of numbers — you speak one language and quickly sense each other\'s mood. The risk is amplifying shared blind spots.';
    const g = [a, b].sort().join('');
    if (g === '02') return 'Ideas meet feeling: one brings direction and novelty, the other warmth and inspiration.';
    if (g === '12') return 'Structure meets care: together it is easy to build a home, a business and daily life.';
    return 'Freedom meets form: a useful difference, but you need explicit agreements so as not to argue about principles.';
  };
  const bands = [
    [86, 'Resonance', 'A rare level of harmony: it is easy for you to understand each other without words. The main thing is not to mistake ease for a guarantee and to keep talking.'],
    [72, 'Living harmony', 'An excellent base: more in common than apart. A difference in temperament turns into interest if you say your expectations out loud.'],
    [60, 'A working union', 'A union where much depends on conscious effort. You are different — and that is exactly why you can teach each other a lot.'],
    [0, 'A tense dialogue', 'The numbers pull in different directions. This is not a verdict but a reason to agree on rules, rhythms and boundaries in advance.']
  ];

  const fortune = {
    1: { planet: 'Sun', colors: [['Gold', '#d9a93a'], ['Orange', '#e07b39']], day: 'Sunday', stone: 'Ruby', motto: 'Start first' },
    2: { planet: 'Moon', colors: [['Pearl', '#e8e4d4'], ['Silver', '#aab4b8']], day: 'Monday', stone: 'Moonstone', motto: 'Listen to the silence' },
    3: { planet: 'Jupiter', colors: [['Violet', '#8d6bc6'], ['Purple', '#a14fa0']], day: 'Thursday', stone: 'Amethyst', motto: 'Speak and create' },
    4: { planet: 'Uranus', colors: [['Electric blue', '#3f7fd6'], ['Grey', '#8a8f98']], day: 'Sunday', stone: 'Garnet', motto: 'Build step by step' },
    5: { planet: 'Mercury', colors: [['Green', '#5cab6a'], ['Light grey', '#b6bcbd']], day: 'Wednesday', stone: 'Emerald', motto: 'Travel light' },
    6: { planet: 'Venus', colors: [['Pink', '#e08aa6'], ['Sky blue', '#6fb4e0']], day: 'Friday', stone: 'Opal', motto: 'Cherish beauty' },
    7: { planet: 'Neptune', colors: [['Sea green', '#52b6b0'], ['White', '#f2f0e6']], day: 'Monday', stone: 'Aquamarine', motto: 'Seek depth' },
    8: { planet: 'Saturn', colors: [['Navy', '#3b5a96'], ['Graphite', '#5a6068']], day: 'Saturday', stone: 'Sapphire', motto: 'Hold your course' },
    9: { planet: 'Mars', colors: [['Red', '#cf4b3f'], ['Crimson', '#9c2f3a']], day: 'Tuesday', stone: 'Red coral', motto: 'Finish boldly' }
  };

  return { meanings, cells, lines, lineBands, lineBand, karmicDebts, challenges, lessons, year, month, day, dayKinds, compat, groups, groupRelation, bands, fortune };
})();
