# بحث الزنبيل · 27 ديسمبر 2026

## وش انشاف
- فيديوهان من صاحب المشروع: لقطة لقطة وبدون الصوت (أكثر من 80 لقطة).
- 32 فيديو يوتيوب: كلامها كامل من الترجمة النصية، بدون مشاهدة الصورة. القائمة في الآخر. واحد منها نسخة مختصرة من فيديو ثاني.

| الملاحظة | القرار |
|---|---|
| فيديو caydeai: غرف بكسل من فوق، وفوق كل شخصية سطر حالة مثل `no pending work` | كل حركة شغل هنا مربوطة بطلب حقيقي، والفقاعة تعد الكلمات الواصلة فعلاً |
| نفس الفيديو: أربع خطوات هي الأدوات، المساعد، الذاكرة، ثم مشكلة حقيقية | للبيت ذاكرة دائمة تدخل في كل طلب |
| فيديو axial.studio: مشهد أبيض ثلاثي الأبعاد، لون لكل ايجنت، ولوحة مهام | لون ودور وغرفة لكل شخص |
| الاثنان مصممان لشاشة كمبيوتر عريضة | بيت طولي يبان كله على شاشة جوال |

## حقائق غيّرت التصميم
- أهل جدة كانوا ينزلون الزنبيل بالحبل من الروشان للبائع: [أرشيف البلاد](https://archive.albiladdaily.com/articles/دليفري-زمان-الباعة-المتجولون/). ومثله في مكة: [Arab News](https://www.arabnews.com/node/1847861/amp).
- تعدد الايجنتس يصرف أكثر: حوالي 15 ضعف المحادثة العادية في نظام بحث Anthropic ([المصدر](https://www.anthropic.com/engineering/multi-agent-research-system)). لذلك العمدة يختار أقل عدد، ويطلب موافقة إذا زادت الخطوات عن وحدة.
- أفكار النماذج تتشابه. شخصيات ناس عاديين مع التفكير خطوة خطوة أعطت أعلى تنوع ([arXiv 2602.20408](https://arxiv.org/html/2602.20408v2)). هذا أساس مكتب التطوير.
- الرسم المسبق خارج الشاشة يخفف الحمل: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas). البيت والسماء ينرسمون مرة، والمتحرك فقط ينرسم كل إطار.
- أول سؤال تجاوبه لوحة الايجنتس: هل فيه شي ينتظرني؟ ([designpixil](https://designpixil.com/blog/agent-dashboard-design)، مدونة وليست دراسة). لذلك الحالة دائماً فوق.

## وش غيّرت فيديوهات يوتيوب
| الدرس | التغيير |
|---|---|
| القدم اللي على الأرض لازم تثبت (Doodley)، والجسم أعلى ما يكون وقت التجاوز (Alan Becker) | المشية كانت معكوسة: القدم تنزلق 54 وحدة في الثانية. انبنت من جديد وصار الانزلاق صفر |
| الصوت أرخص تحسين وأقواه أثراً (Juice it or lose it)، وتنبيه الانتهاء يتكرر في فيديوهات Pixel Agents | نغمة قصيرة عند الموافقة ووصول النتيجة، مع زر كتم |
| الأهم تعرف مين ينتظرك (Nate Herk وSharbel A.) | الحالة تصير صفراء لما البيت ينتظر موافقتك |
| اللوحة اللي ما تساعدك تقرر زينة (Sharbel A.) | ما انضافت رسوم بيانية ولا أرقام للعرض |

## قواعد الحركة
- المشي: سرعة القدم الثابتة تساوي سرعة الجسم بالضبط، فما تنزلق.
- الرأس يتأخر عن الجسم قليلاً، والزنبيل يتأرجح حسب تسارعه.
- شخصان بالكثير يتمشون وقت الهدوء، ووضع تقليل الحركة محترم.
- الحركة ما تؤخر الشغل: طلب Claude ينطلق فوراً والمشهد يلحقه.

## سفاري ورسالة This browser isn't supported
- الرسالة من عارض claude.ai قبل ما تشتغل الصفحة. في كوده تطلع لما المتصفح يرفض كوكي نطاق المحتوى.
- نص "Couldn't open this artifact." يطلع لآيفون نظامه حديث، يعني التحديث مو الحل.
- العارض يقترح في حالة مشابهة تفعيل Prevent Cross-Site Tracking. أنه سبب مشكلة جهاز صاحب المشروع استنتاج، ما تأكد على الجهاز.
- التجربة على محرك WebKit كشفت أن خط Aref Ruqaa تطيح نقاطه، فتبدّل بـ Rakkas.

## ربط الصفحة بحساب الاشتراك
| الطريق | النتيجة |
|---|---|
| `sample` في صفحة claude.ai | الأفضل: مباشر ومن حد الاشتراك |
| `claude.ask` في ويدجت التطبيق | مباشر، 30 سؤال باليوم، والموضوع ينكتب من إعداد الويدجت |
| Routine من المتصفح | مرفوض: السيرفر يرد 405 على طلب OPTIONS، وما يرجّع الجواب لصاحب الطلب |
| Puter.js | حساب Puter مو حساب Claude، فاستبعدناه |
| مفتاح API | بفلوس، ومنفصل عن الاشتراك |

## الفيديوهات
- [I Can See My AI Agents Working in Real Time! (Pixel Agents)](https://www.youtube.com/watch?v=KtG5Ez7KujE)
- [OpenClaw Agents run my business!](https://www.youtube.com/watch?v=72BdaZlB1R0)
- [I Can Actually Watch My AI Agents Work Now](https://www.youtube.com/watch?v=62Rfe1w9NBc)
- [I Built a Virtual Office for My AI Agents in GrokBot](https://www.youtube.com/watch?v=wzC2r426KWs)
- [Agent Office | Self-growing AI teams in a pixel-art virtual office](https://www.youtube.com/watch?v=GgrK8K9RlIA)
- [Someone Built a Virtual Office Where You Can Watch Your AI Agents Work in Real Time](https://www.youtube.com/watch?v=MOPBOiqwOJ8)
- [Visualize AI Agents in VS Code 🤖 | New Extension for Devs](https://www.youtube.com/watch?v=xiSjYKPJ9W8)
- [This GitHub Project Gives AI Agents a 3D Office](https://www.youtube.com/watch?v=FzTwVJh12WA)
- [I built a live office floor for my Claude Code agents](https://www.youtube.com/watch?v=OJbeChZstDM)
- [5 Tiny Offices for Your AI Agents](https://www.youtube.com/watch?v=sErVhG6o5vc)
- [Someone built a virtual office for your AI agents in VS Code.](https://www.youtube.com/watch?v=hYhIOJDahds)
- [Essa ferramenta CRIA um ESCRITÓRIO VIRTUAL com AGENTES DE IA. 🤯](https://www.youtube.com/watch?v=hILwXM_N3K0)
- [ChatDev: The Virtual Office Powered by AI](https://www.youtube.com/watch?v=MoBU_i5vu9U)
- [I Can Actually Watch My AI Agents Work Now](https://www.youtube.com/watch?v=xsAOpqjebOo)
- [Pixel Agents: a team of Claude Code agents in VS Code](https://www.youtube.com/watch?v=ZqalDITPrls)
- [How I Built My Real-Time AI Agent Office (100% Local) | Full Claude Code Tutorial](https://www.youtube.com/watch?v=knZuRQi2Gag)
- [Introducing Agent Mission Control - Agentic AI Coding Dashboard](https://www.youtube.com/watch?v=Su4U9LwkPHw)
- [OpenClaw Mission Control Build | Full Setup](https://www.youtube.com/watch?v=Qi6WVAsT1ZM)
- [OpenClaw + Star Office UI: Build a Visual AI Agent (Tutorial)](https://www.youtube.com/watch?v=GMfcoRB4ki8)
- [How To Build a PREMIUM Hermes Agent Mission Control Dashboard](https://www.youtube.com/watch?v=gf9C42ybZLY)
- [OpenClaw is 100x better with this tool (Mission Control)](https://www.youtube.com/watch?v=RhLpV6QDBFE)
- [How I Built My OpenClaw Mission Control (Exact Prompts + Free Download)](https://www.youtube.com/watch?v=vfLQTrS-gRc)
- [Claude Code Just Got an Agent Dashboard](https://www.youtube.com/watch?v=ZAaxx3qyT8g)
- [Claude Code on your phone in 10 minutes](https://www.youtube.com/watch?v=FEDiAHzS0zw)
- [Claude Code on your Phone is OFFICIAL (it changes  everything)](https://www.youtube.com/watch?v=ocQ7ZKhHU5Q)
- [Coding on the go with Claude Code](https://www.youtube.com/watch?v=-OH1y7CjIew)
- [How to Actually Start a Claude Code Session From Your Phone](https://www.youtube.com/watch?v=bMBT1RlOmXE)
- [ALAN BECKER - Animating Walk Cycles](https://www.youtube.com/watch?v=2y6aVz0Acx0)
- [How to animate a WALK CYCLE](https://www.youtube.com/watch?v=40ybh6YWsCg)
- [Animating LEGS (Walk Cycles and Weight) - Doodley](https://www.youtube.com/watch?v=6lGPvMLE8Oo)
- [Secrets of Game Feel and Juice](https://www.youtube.com/watch?v=216_5nu4aVQ)
- [Juice it or lose it - a talk by Martin Jonasson & Petri Purho](https://www.youtube.com/watch?v=Fy0aCDmgnxg)
